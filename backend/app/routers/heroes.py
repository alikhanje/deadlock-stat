import asyncio
from datetime import datetime

from fastapi import APIRouter, Query

from app import deadlock_client as api
from app.meta import hero_table, win_rate_changes
from app.routers.builds import hero_info, since
from app.routers.patches import get_patches

router = APIRouter(prefix="/api/heroes", tags=["heroes"])

TABLE_DAYS = 30
RISING_COMPARE_DAYS = 7
RISING_LIMIT = 6
SUMMARY_DAYS = 7
PLAYERS_PER_MATCH = 12
MAX_TIER = 11  # Eternus; 0 (Obscurus) — «без ранга», его не показываем
SUBRANKS = 6


def badge_range(tier: int | None) -> tuple[int, int] | None:
    """Диапазон badge для фильтра по рангу. badge = тир * 10 + подранг (Eternus 1 → 111).

    Берём ранг целиком, со всеми подрангами: Emissary → 71..76. Без тира — все ранги (None).
    """
    if tier is None:
        return None
    return tier * 10 + 1, tier * 10 + SUBRANKS


def rank_option(info: dict) -> dict:
    """Ранг для переключателя на фронте: имя, цвет и значок."""
    images = info.get("images", {})
    return {
        "tier": info["tier"],
        "name": info["name"],
        "color": info.get("color"),
        "image": images.get("small_subrank1_webp") or images.get("large_webp"),
    }


def iso_to_unix(value: str) -> int:
    return int(datetime.fromisoformat(value.replace("Z", "+00:00")).timestamp())


def total_matches(stats: list[dict]) -> int:
    return round(sum(s.get("matches", 0) for s in stats) / PLAYERS_PER_MATCH)


@router.get("/summary")
async def summary():
    stats = await api.get_json(
        "/v1/analytics/hero-stats", {"min_unix_timestamp": since(SUMMARY_DAYS)}, ttl=1800, timeout=60
    )
    return {"days": SUMMARY_DAYS, "matches": total_matches(stats)}


@router.get("/ranks")
async def rank_options():
    ranks = await api.get_ranks_map()
    return [rank_option(ranks[tier]) for tier in range(1, MAX_TIER + 1) if tier in ranks]


@router.get("")
async def heroes_table(
    tier: int | None = Query(None, ge=1, le=MAX_TIER, description="Ранг целиком: 1 — Initiate … 11 — Eternus"),
):
    badges = badge_range(tier)
    params = {"min_unix_timestamp": since(TABLE_DAYS)}
    if badges:
        params["min_average_badge"], params["max_average_badge"] = badges

    stats, heroes = await asyncio.gather(
        api.get_json("/v1/analytics/hero-stats", params, ttl=1800, timeout=60),
        api.get_heroes_map(),
    )
    rows = hero_table([s for s in stats if s["hero_id"] in heroes])
    return {
        "days": TABLE_DAYS,
        "tier": tier,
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
