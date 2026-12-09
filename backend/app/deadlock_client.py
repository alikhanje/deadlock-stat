import asyncio
import re

import httpx
from fastapi import HTTPException

from app import cache

BASE_URL = "https://api.deadlock-api.com"


client = httpx.AsyncClient(base_url=BASE_URL, timeout=15)


async def get_json(path: str, params: dict | None = None, ttl: float = 60, timeout: float | None = None):
    key = path + "?" + str(sorted((params or {}).items()))
    cached = cache.get(key)
    if cached is not None:
        return cached

    try:
        response = await client.get(path, params=params, timeout=timeout or client.timeout)
    except httpx.HTTPError:
        raise HTTPException(503, "Не удалось связаться с Deadlock API, попробуй позже")

    if response.status_code == 404:
        raise HTTPException(404, "Не найдено")
    if response.status_code == 429 or response.status_code >= 500:
        raise HTTPException(503, "Deadlock API перегружен, попробуй через минуту")
    if response.status_code >= 400:
        raise HTTPException(502, f"Deadlock API ответил ошибкой {response.status_code}")

    data = response.json()
    if ttl > 0:
        cache.set(key, data, ttl)
    return data


def hero_slug(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


async def get_heroes_map() -> dict[int, dict]:
    heroes = await get_json("/v1/assets/heroes", {"only_active": "true"}, ttl=3600)
    return {
        hero["id"]: {
            "name": hero["name"],
            "image": hero["images"].get("icon_image_small_webp") or hero["images"].get("icon_image_small"),
            "card": hero["images"].get("icon_hero_card") or hero["images"].get("icon_hero_card_webp"),
            "slug": hero_slug(hero["name"]),
            "color": (hero.get("colors") or {}).get("ui"),
            "background": hero["images"].get("background_image_webp") or hero["images"].get("background_image"),
        }
        for hero in heroes
    }


async def get_items_map() -> dict[int, dict]:
    items = await get_json("/v1/assets/items", ttl=3600)
    return {
        item["id"]: {
            "id": item["id"],
            "name": item["name"],
            "image": item.get("shop_image_webp") or item.get("shop_image") or item.get("image_webp"),
            "slot": item.get("item_slot_type"),
            "tier": item.get("item_tier"),
            "cost": item.get("cost"),
        }
        for item in items
        if item.get("type") == "upgrade"
    }


async def get_item_components() -> dict[int, set[int]]:
    items = await get_json("/v1/assets/items", ttl=3600)
    id_by_class = {item.get("class_name"): item["id"] for item in items}
    components = {}
    for item in items:
        if item.get("type") != "upgrade":
            continue
        ids = {c if isinstance(c, int) else id_by_class.get(c) for c in item.get("component_items") or []}
        ids.discard(None)
        if ids:
            components[item["id"]] = ids
    return components


async def get_hero_abilities(hero_id: int) -> list[dict]:
    heroes, items = await asyncio.gather(
        get_json("/v1/assets/heroes", {"only_active": "true"}, ttl=3600),
        get_json("/v1/assets/items", ttl=3600),
    )
    hero = next((h for h in heroes if h["id"] == hero_id), None)
    if hero is None:
        return []
    by_class = {item.get("class_name"): item for item in items}
    abilities = []
    for slot in range(1, 5):
        item = by_class.get((hero.get("items") or {}).get(f"signature{slot}"))
        if item:
            abilities.append({
                "id": item["id"],
                "slot": slot,
                "name": item.get("name"),
                "image": item.get("image_webp") or item.get("image"),
            })
    return abilities


async def get_ranks_map() -> dict[int, dict]:
    ranks = await get_json("/v1/assets/ranks", ttl=3600)
    return {rank["tier"]: rank for rank in ranks}


async def close() -> None:
    await client.aclose()
