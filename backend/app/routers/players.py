import asyncio
import time
from collections import defaultdict

from fastapi import APIRouter, HTTPException, Query

from app import deadlock_client as api
from app.steam_id import parse_player_query

router = APIRouter(prefix="/api/players", tags=["players"])

MATCH_MODES = {1: "Обычный", 4: "Рейтинговый"}
THIRTY_DAYS = 30 * 24 * 60 * 60



async def optional(coro, default):
    try:
        return await coro
    except HTTPException as error:
        if error.status_code == 404:
            return default
        raise


def short_profile(steam: dict) -> dict:
    return {
        "account_id": steam["account_id"],
        "name": steam.get("personaname") or f"Игрок {steam['account_id']}",
        "avatar": steam.get("avatarmedium") or steam.get("avatar"),
        "profile_url": steam.get("profileurl"),
        "matches_30d": steam.get("matches_played_last_30d"),
    }


def kda(kills: int, deaths: int, assists: int) -> float:
    return round((kills + assists) / max(deaths, 1), 2)


def is_win(match: dict) -> bool:
    return match["match_result"] == match["player_team"]


async def get_history(account_id: int) -> list[dict]:
    history = await optional(api.get_json(f"/v1/players/{account_id}/match-history", ttl=300), [])
    return sorted(history, key=lambda m: m["start_time"], reverse=True)


def build_rank(rank: dict | None, ranks_map: dict) -> dict | None:
    if not rank or not rank.get("rank"):
        return None
    tier, subrank = rank["rank"], rank.get("subrank")
    info = ranks_map.get(tier)
    if info is None:
        return None
    images = info.get("images", {})
    return {
        "name": info["name"],
        "subrank": subrank,
        "color": info.get("color"),
        "image": images.get(f"small_subrank{subrank}_webp") or images.get("large_webp"),
    }


def build_summary(history: list[dict]) -> dict:
    total = len(history)
    wins = sum(1 for m in history if is_win(m))
    kills = sum(m["player_kills"] for m in history)
    deaths = sum(m["player_deaths"] for m in history)
    assists = sum(m["player_assists"] for m in history)
    month_ago = time.time() - THIRTY_DAYS
    return {
        "matches": total,
        "wins": wins,
        "win_rate": round(wins / total * 100, 1) if total else 0,
        "kda": kda(kills, deaths, assists),
        "avg_kills": round(kills / total, 1) if total else 0,
        "avg_deaths": round(deaths / total, 1) if total else 0,
        "avg_assists": round(assists / total, 1) if total else 0,
        "last_30d_matches": sum(1 for m in history if m["start_time"] >= month_ago),
    }


def build_top_heroes(history: list[dict], heroes: dict, limit: int = 5) -> list[dict]:
    by_hero = defaultdict(lambda: {"matches": 0, "wins": 0, "kills": 0, "deaths": 0, "assists": 0})
    for m in history:
        s = by_hero[m["hero_id"]]
        s["matches"] += 1
        s["wins"] += is_win(m)  # True = 1, False = 0
        s["kills"] += m["player_kills"]
        s["deaths"] += m["player_deaths"]
        s["assists"] += m["player_assists"]

    top = sorted(
        by_hero.items(),
        key=lambda item: (item[1]["matches"], item[1]["wins"] / item[1]["matches"]),
        reverse=True,
    )[:limit]
    return [
        {
            "hero_id": hero_id,
            "name": heroes.get(hero_id, {}).get("name", f"Герой {hero_id}"),
            "image": heroes.get(hero_id, {}).get("image"),
            "slug": heroes.get(hero_id, {}).get("slug"),
            "matches": s["matches"],
            "win_rate": round(s["wins"] / s["matches"] * 100, 1),
            "kda": kda(s["kills"], s["deaths"], s["assists"]),
        }
        for hero_id, s in top
    ]


def build_signature_hero(top_heroes: list[dict], heroes: dict, total_matches: int) -> dict | None:
    if not top_heroes:
        return None
    best = top_heroes[0]
    hero = heroes.get(best["hero_id"], {})
    return {
        **best,
        "card": hero.get("card"),
        "slug": hero.get("slug"),
        "color": hero.get("color"),
        "background": hero.get("background"),
        "share": round(best["matches"] / total_matches * 100, 1),
    }




@router.get("/search")
async def search_players(q: str = Query(min_length=1, max_length=100)):
    account_id = parse_player_query(q)

    if account_id is not None:
        profiles = await optional(api.get_json("/v1/players/steam", {"account_ids": account_id}, ttl=600), [])
        if profiles:
            return [short_profile(profiles[0])]
        return [{"account_id": account_id, "name": f"Игрок {account_id}", "avatar": None, "matches_30d": None}]

    results = await api.get_json("/v1/players/steam-search", {"search_query": q, "limit": 10}, ttl=300)
    return [short_profile(p) for p in results]


@router.get("/{account_id}")
async def get_player(account_id: int):
    profiles, rank, history, heroes, ranks_map = await asyncio.gather(
        optional(api.get_json("/v1/players/steam", {"account_ids": account_id}, ttl=600), []),
        optional(api.get_json(f"/v1/players/{account_id}/rank", ttl=300), None),
        get_history(account_id),
        api.get_heroes_map(),
        api.get_ranks_map(),
    )

    if not profiles and not history:
        raise HTTPException(404, "Игрок не найден")

    profile = short_profile(profiles[0]) if profiles else {
        "account_id": account_id, "name": f"Игрок {account_id}", "avatar": None, "profile_url": None,
    }
    profile.pop("matches_30d", None)

    top_heroes = build_top_heroes(history, heroes)

    return {
        **profile,
        "rank": build_rank(rank, ranks_map),
        "summary": build_summary(history),
        "signature_hero": build_signature_hero(top_heroes, heroes, len(history)),
        "top_heroes": top_heroes,
    }


@router.get("/{account_id}/matches")
async def get_player_matches(
    account_id: int,
    limit: int = Query(20, ge=1, le=50),
    offset: int = Query(0, ge=0),
):

    history, heroes = await asyncio.gather(get_history(account_id), api.get_heroes_map())

    items = []
    for m in history[offset : offset + limit]:
        hero = heroes.get(m["hero_id"], {})
        items.append({
            "match_id": m["match_id"],
            "hero_id": m["hero_id"],
            "hero_name": hero.get("name", f"Герой {m['hero_id']}"),
            "hero_image": hero.get("image"),
            "start_time": m["start_time"],
            "duration_s": m["match_duration_s"],
            "won": is_win(m),
            "kills": m["player_kills"],
            "deaths": m["player_deaths"],
            "assists": m["player_assists"],
            "net_worth": m["net_worth"],
            "last_hits": m["last_hits"],
            "hero_level": m["hero_level"],
            "mode": MATCH_MODES.get(m["match_mode"], "Другой"),
        })

    return {"total": len(history), "items": items}
