import httpx
from fastapi import HTTPException

from app import cache

BASE_URL = "https://api.deadlock-api.com"


client = httpx.AsyncClient(base_url=BASE_URL, timeout=15)


async def get_json(path: str, params: dict | None = None, ttl: float = 60):
    key = path + "?" + str(sorted((params or {}).items()))
    cached = cache.get(key)
    if cached is not None:
        return cached

    try:
        response = await client.get(path, params=params)
    except httpx.HTTPError:
        raise HTTPException(503, "Не удалось связаться с Deadlock API, попробуй позже")

    if response.status_code == 404:
        raise HTTPException(404, "Не найдено")
    if response.status_code == 429 or response.status_code >= 500:
        raise HTTPException(503, "Deadlock API перегружен, попробуй через минуту")
    if response.status_code >= 400:
        raise HTTPException(502, f"Deadlock API ответил ошибкой {response.status_code}")

    data = response.json()
    cache.set(key, data, ttl)
    return data


async def get_heroes_map() -> dict[int, dict]:
    heroes = await get_json("/v1/assets/heroes", {"only_active": "true"}, ttl=3600)
    return {
        hero["id"]: {
            "name": hero["name"],
            "image": hero["images"].get("icon_image_small_webp") or hero["images"].get("icon_image_small"),
        }
        for hero in heroes
    }


async def get_ranks_map() -> dict[int, dict]:
    ranks = await get_json("/v1/assets/ranks", ttl=3600)
    return {rank["tier"]: rank for rank in ranks}


async def close() -> None:
    await client.aclose()
