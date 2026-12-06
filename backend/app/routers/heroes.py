import asyncio
from datetime import datetime

from fastapi import APIRouter

from app import deadlock_client as api
from app.meta import hero_table, win_rate_changes
from app.routers.builds import hero_info, since
from app.routers.patches import get_patches

router = APIRouter(prefix="/api/heroes", tags=["heroes"])

TABLE_DAYS = 30
RISING_COMPARE_DAYS = 7
RISING_LIMIT = 6


def iso_to_unix(value: str) -> int:
    return int(datetime.fromisoformat(value.replace("Z", "+00:00")).timestamp())


@router.get("")
async def heroes_table():
    stats, heroes = await asyncio.gather(
        api.get_json("/v1/analytics/hero-stats", {"min_unix_timestamp": since(TABLE_DAYS)}, ttl=1800, timeout=60),
        api.get_heroes_map(),
    )
    rows = hero_table([s for s in stats if s["hero_id"] in heroes])
    return {
        "days": TABLE_DAYS,
        "heroes": [{**row, **hero_info(heroes[row["hero_id"]])} for row in rows],
    }


@router.get("/rising")
async def rising_heroes():
    patches = await get_patches()
    patch = patches[0]
    patch_time = iso_to_unix(patch["date"]) // 3600 * 3600

    before, after, heroes = await asyncio.gather(
        api.get_json(
            "/v1/analytics/hero-stats",
            {"min_unix_timestamp": patch_time - RISING_COMPARE_DAYS * 86400, "max_unix_timestamp": patch_time},
            ttl=3600,
            timeout=60,
        ),
        api.get_json("/v1/analytics/hero-stats", {"min_unix_timestamp": patch_time}, ttl=1800, timeout=60),
        api.get_heroes_map(),
    )
    changes = win_rate_changes(
        [s for s in before if s["hero_id"] in heroes],
        [s for s in after if s["hero_id"] in heroes],
        limit=RISING_LIMIT,
    )
    return {
        "patch": {key: patch[key] for key in ("title", "date", "kind")},
        "compare_days": RISING_COMPARE_DAYS,
        "heroes": [{**row, **hero_info(heroes[row["hero_id"]])} for row in changes],
    }
