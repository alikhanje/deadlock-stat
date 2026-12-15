import asyncio
import random
import re
import time
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Query

from app import cache
from app import deadlock_client as api
from app.ability_order import most_common_order
from app.community_builds import build_name, top_builds
from app.hero_builds import MIN_COST, common_final_build
from app.hero_roles import group_by_roles
from app.meta import build_item_stages, rate_heroes
from app.routers.matches import final_items, item_timeline
from app.routers.players import build_rank, optional

router = APIRouter(prefix="/api/builds", tags=["builds"])

MIN_BADGE = 101
MIN_RANK_NAME = "Ascendant+"
META_DAYS = 7
MATCHES_LIMIT = 10


def since(days: int) -> int:
    now = int(time.time())
    return now // 3600 * 3600 - days * 86400


def analytics_params() -> dict:
    return {"min_average_badge": MIN_BADGE, "min_unix_timestamp": since(META_DAYS)}


def hero_info(hero: dict) -> dict:
    keys = ("name", "slug", "image", "card", "color", "background")
    return {key: hero.get(key) for key in keys}


def team_number(value) -> int | None:
    if isinstance(value, int):
        return value
    digits = re.sub(r"\D", "", str(value or ""))
    return int(digits) if digits else None


def to_unix(value) -> int | None:
    if isinstance(value, (int, float)):
        return int(value)
    if isinstance(value, str):
        return int(datetime.strptime(value, "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc).timestamp())
    return None


async def get_meta() -> list[dict]:
    stats, heroes = await asyncio.gather(
        api.get_json("/v1/analytics/hero-stats", analytics_params(), ttl=1800, timeout=60),
        api.get_heroes_map(),
    )
    rated = rate_heroes([s for s in stats if s["hero_id"] in heroes])
    return [{**row, **hero_info(heroes[row["hero_id"]])} for row in rated]


@router.get("/meta")
async def meta():
    heroes = await get_meta()
    categories, unknown = group_by_roles(heroes)
    return {
        "rank": MIN_RANK_NAME,
        "days": META_DAYS,
        "heroes": heroes,
        "categories": categories,
        "unknown_role_names": unknown,
    }


@router.get("/heroes/{slug}")
async def hero_build(slug: str):
    heroes = await get_meta()
    hero = next((h for h in heroes if h["slug"] == slug), None)
    if hero is None:
        raise HTTPException(404, "Герой не найден")

    item_stats, items_map = await asyncio.gather(
        api.get_json("/v1/analytics/item-stats", {"hero_id": hero["hero_id"], **analytics_params()}, ttl=1800, timeout=60),
        api.get_items_map(),
    )
    return {
        "rank": MIN_RANK_NAME,
        "days": META_DAYS,
        "hero": hero,
        "stages": build_item_stages(item_stats, items_map, hero["matches"]),
    }


MATCH_PARAMS = {
    "min_average_badge": MIN_BADGE,
    "order_by": "match_id",
    "order_direction": "desc",
    "include_player_info": "true",
    "include_player_items": "true",
    "include_player_kda": "true",
}


def match_lineup(match: dict, player: dict, heroes: dict) -> dict:
    my_team = team_number(player.get("team"))

    def entry(p: dict) -> dict:
        hero = heroes.get(p.get("hero_id"), {})
        return {
            "name": hero.get("name", f"#{p.get('hero_id')}"),
            "slug": hero.get("slug"),
            "image": hero.get("image"),
            "is_player": p is player,
        }

    players = sorted(match.get("players", []), key=lambda p: p.get("player_slot") or 0)
    return {
        "allies": [entry(p) for p in players if team_number(p.get("team")) == my_team],
        "enemies": [entry(p) for p in players if team_number(p.get("team")) != my_team],
    }


async def describe_players(picked: list[tuple[dict, dict]], detailed: bool = False) -> list[dict]:
    items_map, ranks_map, heroes, components = await asyncio.gather(
        api.get_items_map(), api.get_ranks_map(), api.get_heroes_map(), api.get_item_components()
    )

    account_ids = ",".join(str(p["account_id"]) for _, p in picked if p.get("account_id"))
    profiles = await optional(api.get_json("/v1/players/steam", {"account_ids": account_ids}, ttl=600), []) if account_ids else []
    names = {p["account_id"]: p for p in profiles}

    items = []
    for match, p in picked:
        badge = match.get("average_badge") or 0
        steam = names.get(p.get("account_id"), {})
        hero = heroes.get(p.get("hero_id"))
        items.append({
            "match_id": match["match_id"],
            "start_time": to_unix(match.get("start_time")),
            "duration_s": match.get("duration_s"),
            "won": team_number(p.get("team")) == team_number(match.get("winning_team")),
            "rank": build_rank({"rank": badge // 10, "subrank": badge % 10}, ranks_map) if badge else None,
            "hero": hero_info(hero) if hero else None,
            "account_id": p.get("account_id"),
            "name": steam.get("personaname"),
            "avatar": steam.get("avatar"),
            "kills": p.get("kills", 0),
            "deaths": p.get("deaths", 0),
            "assists": p.get("assists", 0),
            "net_worth": p.get("net_worth", 0),
            "items": final_items(p, items_map),
            **(
                {"timeline": item_timeline(p, items_map, components), "lineup": match_lineup(match, p, heroes)}
                if detailed
                else {}
            ),
        })
    return items


@router.get("/recent")
async def recent_builds(limit: int = Query(5, ge=1, le=10)):
    params = {**MATCH_PARAMS, "min_unix_timestamp": since(1), "limit": limit}
    matches = await api.get_json("/v1/matches/metadata", params, ttl=300, timeout=60)

    picked = []
    for match in matches:
        players = [p for p in match.get("players", []) if p.get("items")]
        if players:
            picked.append((match, max(players, key=lambda p: p.get("net_worth", 0))))

    return {"rank": MIN_RANK_NAME, "items": await describe_players(picked)}


POPULAR_DAYS = 7
POPULAR_SAMPLE = 100
POPULAR_MIN_DURATION_S = 25 * 60
POPULAR_MIN_GAMES = 10


async def hero_final_build(hero_id: int, items_map: dict) -> dict | None:
    start = since(POPULAR_DAYS)
    key = f"final-build:{hero_id}:{start}"
    cached = cache.get(key)
    if cached is not None:
        return cached or None

    params = {
        "hero_ids": hero_id,
        "min_average_badge": MIN_BADGE,
        "min_duration_s": POPULAR_MIN_DURATION_S,
        "min_unix_timestamp": start,
        "order_by": "match_id",
        "order_direction": "desc",
        "limit": POPULAR_SAMPLE,
        "include_player_info": "true",
        "include_player_items": "true",
    }
    try:
        matches = await api.get_json("/v1/matches/metadata", params, ttl=0, timeout=60)
    except HTTPException:
        return None

    games = []
    for match in matches:
        player = next((p for p in match.get("players", []) if p.get("hero_id") == hero_id), None)
        if player:
            games.append((match, player))

    result = {}
    if len(games) >= POPULAR_MIN_GAMES:
        wins = sum(team_number(p.get("team")) == team_number(m.get("winning_team")) for m, p in games)
        result = {
            "matches": len(games),
            "win_rate": round(wins / len(games) * 100, 1),
            **common_final_build([p for _, p in games], items_map),
        }
    cache.set(key, result, 3600)
    return result or None


def popular_info() -> dict:
    return {
        "days": POPULAR_DAYS,
        "rank": MIN_RANK_NAME,
        "min_duration_min": POPULAR_MIN_DURATION_S // 60,
        "min_cost": MIN_COST,
    }


async def hero_id_by_slug(slug: str) -> int:
    heroes = await api.get_heroes_map()
    hero_id = next((hero_id for hero_id, h in heroes.items() if h["slug"] == slug), None)
    if hero_id is None:
        raise HTTPException(404, "Герой не найден")
    return hero_id


@router.get("/popular")
async def popular_builds(limit: int = Query(5, ge=1, le=10)):
    heroes, items_map = await asyncio.gather(api.get_heroes_map(), api.get_items_map())
    hero_ids = random.sample(list(heroes), min(limit, len(heroes)))
    builds = await asyncio.gather(*(hero_final_build(hero_id, items_map) for hero_id in hero_ids))

    items = [
        {"hero": hero_info(heroes[hero_id]), **build}
        for hero_id, build in zip(hero_ids, builds)
        if build and build["core"]
    ]
    return {**popular_info(), "items": items}


@router.get("/heroes/{slug}/final")
async def hero_popular_build(slug: str):
    hero_id, items_map = await asyncio.gather(hero_id_by_slug(slug), api.get_items_map())
    build = await hero_final_build(hero_id, items_map)
    return {**popular_info(), "build": build if build and build["core"] else None}


COMMUNITY_DAYS = 30


async def community_build_name(build_id: int) -> str | None:
    params = {"build_id": build_id, "only_latest": "true"}
    try:
        return build_name(await api.get_json("/v1/builds", params, ttl=3600))
    except HTTPException:
        return None


@router.get("/heroes/{slug}/community")
async def hero_community_builds(slug: str):
    hero_id = await hero_id_by_slug(slug)
    params = {"hero_ids": hero_id, "min_average_badge": MIN_BADGE, "min_unix_timestamp": since(COMMUNITY_DAYS)}
    stats = await api.get_json("/v1/analytics/hero-build-stats", params, ttl=3600, timeout=60)

    builds = top_builds(stats)
    names = await asyncio.gather(*(community_build_name(build["id"]) for build in builds))
    return {
        "rank": MIN_RANK_NAME,
        "days": COMMUNITY_DAYS,
        "items": [{**build, "name": name} for build, name in zip(builds, names)],
    }


ABILITY_MIN_MATCHES = 30


@router.get("/heroes/{slug}/abilities")
async def hero_ability_order(slug: str):
    """Самый частый порядок прокачки способностей героя (Ascendant+, 7 дней)."""
    hero_id = await hero_id_by_slug(slug)
    params = {**analytics_params(), "hero_id": hero_id, "min_matches": ABILITY_MIN_MATCHES}
    abilities, nodes = await asyncio.gather(
        api.get_hero_abilities(hero_id),
        api.get_json("/v1/analytics/ability-order-tree", params, ttl=1800, timeout=60),
    )
    return {
        "rank": MIN_RANK_NAME,
        "days": META_DAYS,
        "abilities": abilities,
        "order": most_common_order(nodes),
    }


@router.get("/heroes/{slug}/matches")
async def hero_recent_matches(slug: str):
    hero_id = await hero_id_by_slug(slug)

    params = {**MATCH_PARAMS, "hero_ids": hero_id, "min_unix_timestamp": since(META_DAYS), "limit": MATCHES_LIMIT}
    matches = await api.get_json("/v1/matches/metadata", params, ttl=300, timeout=60)

    picked = []
    for match in matches:
        player = next((p for p in match.get("players", []) if p.get("hero_id") == hero_id), None)
        if player:
            picked.append((match, player))

    return {"rank": MIN_RANK_NAME, "items": await describe_players(picked, detailed=True)}
