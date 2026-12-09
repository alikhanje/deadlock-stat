import asyncio
from typing import Literal

from fastapi import APIRouter, Query

from app import cache
from app import deadlock_client as api
from app.routers.players import build_rank, optional

router = APIRouter(prefix="/api/leaderboard", tags=["leaderboard"])

REGIONS = {
    "Europe": "Европа",
    "NAmerica": "Северная Америка",
    "SAmerica": "Южная Америка",
    "Asia": "Азия",
    "Oceania": "Океания",
}
Region = Literal["Europe", "NAmerica", "SAmerica", "Asia", "Oceania"]

LEADERBOARD_TTL = 3600
MAX_CANDIDATES = 20
RANK_BATCH = 200


def resolve_account(candidates: list[int], ranks: dict[int, dict]) -> int | None:
    if not candidates or len(candidates) > MAX_CANDIDATES:
        return None

    ranked = [c for c in candidates if (ranks.get(c) or {}).get("badge")]
    if ranked:
        def strength(account_id):
            info = ranks[account_id]
            last_match = info.get("last_match") or {}
            return info["badge"], last_match.get("start_time") or 0

        return max(ranked, key=strength)
    return candidates[0] if len(candidates) == 1 else None


async def fetch_ranks(account_ids: list[int]) -> dict[int, dict]:
    batches = [account_ids[i:i + RANK_BATCH] for i in range(0, len(account_ids), RANK_BATCH)]
    results = await asyncio.gather(*(
        optional(api.get_json("/v1/players/rank", {"account_ids": ",".join(map(str, batch))}, ttl=0), [])
        for batch in batches
    ))
    return {row["account_id"]: row for rows in results for row in rows}


async def region_leaderboard(region: str) -> list[dict]:
    key = f"leaderboard:{region}"
    cached = cache.get(key)
    if cached is not None:
        return cached

    data, heroes, ranks_map = await asyncio.gather(
        api.get_json(f"/v1/leaderboard/{region}", ttl=0, timeout=60),
        api.get_heroes_map(),
        api.get_ranks_map(),
    )
    entries = data.get("entries", [])

    to_check = sorted({
        account_id
        for entry in entries
        if len(entry.get("possible_account_ids") or []) <= MAX_CANDIDATES
        for account_id in entry.get("possible_account_ids") or []
    })
    ranks = await fetch_ranks(to_check)

    rows = []
    for entry in entries:
        account_id = resolve_account(entry.get("possible_account_ids") or [], ranks)
        rank = ranks.get(account_id) if account_id else None
        rows.append({
            "place": entry["rank"],
            "name": entry.get("account_name") or "—",
            "account_id": account_id,
            "rank": build_rank(rank, ranks_map) if rank else None,
            "heroes": [
                {key: heroes[hero_id].get(key) for key in ("name", "slug", "image")}
                for hero_id in entry.get("top_hero_ids") or []
                if hero_id in heroes
            ],
        })
    rows.sort(key=lambda row: row["place"])
    cache.set(key, rows, LEADERBOARD_TTL)
    return rows


async def add_avatars(rows: list[dict]) -> list[dict]:
    ids = [row["account_id"] for row in rows if row["account_id"]]
    if not ids:
        return rows
    profiles = await optional(api.get_json("/v1/players/steam", {"account_ids": ",".join(map(str, ids))}, ttl=3600), [])
    avatars = {p["account_id"]: p.get("avatarmedium") or p.get("avatar") for p in profiles}
    return [{**row, "avatar": avatars.get(row["account_id"])} for row in rows]


@router.get("")
async def leaderboard(
    region: Region = "Europe",
    offset: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
):
    rows = await region_leaderboard(region)
    return {
        "region": region,
        "regions": [{"id": key, "name": name} for key, name in REGIONS.items()],
        "total": len(rows),
        "items": await add_avatars(rows[offset:offset + limit]),
    }
