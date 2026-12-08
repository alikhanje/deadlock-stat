import asyncio

from fastapi import APIRouter, HTTPException

from app import deadlock_client as api
from app.routers.players import MATCH_MODES, optional

router = APIRouter(prefix="/api/matches", tags=["matches"])


TEAM_NAMES = {0: "Hidden King", 1: "Archmother"}


def final_items(player: dict, items_map: dict) -> list[dict]:
    result = []
    seen = set()
    for purchase in player.get("items", []):
        item = items_map.get(purchase["item_id"])
        if item is None or purchase.get("sold_time_s"):
            continue
        if item["id"] in seen:
            continue
        seen.add(item["id"])
        result.append(item)
    return result


UPGRADED_FLAG = 1


def item_timeline(player: dict, items_map: dict, components: dict[int, set[int]] | None = None) -> list[dict]:
    components = components or {}
    purchases = sorted(player.get("items") or [], key=lambda p: p.get("game_time_s") or 0)

    timeline = []
    for purchase in purchases:
        item = items_map.get(purchase.get("item_id"))
        if item is None:
            continue
        sold_s = purchase.get("sold_time_s") or None
        status, upgraded_into = "kept", None
        if sold_s and purchase.get("flags", 0) & UPGRADED_FLAG:
            status = "upgraded"
            upgraded_into = next(
                (
                    items_map[p["item_id"]]["name"]
                    for p in purchases
                    if p.get("item_id") in items_map
                    and abs((p.get("game_time_s") or 0) - sold_s) <= 1
                    and item["id"] in components.get(p["item_id"], set())
                ),
                None,
            )
        elif sold_s:
            status = "sold"

        timeline.append({
            **item,
            "bought_s": purchase.get("game_time_s") or 0,
            "sold_s": sold_s,
            "status": status,
            "upgraded_into": upgraded_into,
        })
    return timeline


def last_stats(player: dict) -> dict:
    stats = player.get("stats") or []
    return stats[-1] if stats else {}


@router.get("/{match_id}")
async def get_match(match_id: int):
    metadata, heroes, items_map, components = await asyncio.gather(
        api.get_json(f"/v1/matches/{match_id}/metadata", ttl=86400),
        api.get_heroes_map(),
        api.get_items_map(),
        api.get_item_components(),
    )
    info = metadata.get("match_info")
    if not info:
        raise HTTPException(404, "Матч не найден")

    players = info.get("players", [])

    account_ids = ",".join(str(p["account_id"]) for p in players if p.get("account_id"))
    profiles = await optional(api.get_json("/v1/players/steam", {"account_ids": account_ids}, ttl=600), [])
    names = {p["account_id"]: p for p in profiles}

    winning_team = info.get("winning_team")
    teams = {
        team: {"team": team, "name": TEAM_NAMES.get(team, f"Команда {team}"), "won": team == winning_team, "players": []}
        for team in (0, 1)
    }

    for p in players:
        hero = heroes.get(p["hero_id"], {})
        steam = names.get(p.get("account_id"), {})
        stats = last_stats(p)
        teams.setdefault(p["team"], {"team": p["team"], "name": f"Команда {p['team']}", "won": False, "players": []})
        teams[p["team"]]["players"].append({
            "account_id": p.get("account_id"),
            "name": steam.get("personaname") or "Скрытый игрок",
            "avatar": steam.get("avatar"),
            "hero_id": p["hero_id"],
            "hero_name": hero.get("name", f"Герой {p['hero_id']}"),
            "hero_image": hero.get("image"),
            "hero_slug": hero.get("slug"),
            "level": p.get("level"),
            "kills": p.get("kills", 0),
            "deaths": p.get("deaths", 0),
            "assists": p.get("assists", 0),
            "net_worth": p.get("net_worth", 0),
            "last_hits": p.get("last_hits", 0),
            "denies": p.get("denies", 0),
            "player_damage": stats.get("player_damage", 0),
            "objective_damage": stats.get("boss_damage", 0),
            "healing": stats.get("player_healing", 0),
            "items": final_items(p, items_map),
            "timeline": item_timeline(p, items_map, components),
        })

    for team in teams.values():
        team["players"].sort(key=lambda pl: pl["net_worth"], reverse=True)
        team["kills"] = sum(pl["kills"] for pl in team["players"])
        team["net_worth"] = sum(pl["net_worth"] for pl in team["players"])

    return {
        "match_id": info["match_id"],
        "start_time": info.get("start_time"),
        "duration_s": info.get("duration_s"),
        "mode": MATCH_MODES.get(info.get("match_mode"), "Другой"),
        "winning_team": winning_team,
        # Сначала победители
        "teams": sorted(teams.values(), key=lambda t: not t["won"]),
    }
