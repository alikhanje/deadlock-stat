from fastapi import APIRouter, HTTPException

from app import deadlock_client as api
from app.patch_notes import classify_patch, parse_patch_html

router = APIRouter(prefix="/api/patches", tags=["patches"])


def to_patch(raw: dict) -> dict:
    title = (raw.get("title") or "Обновление").strip()
    blocks = parse_patch_html(raw.get("content"))
    return {
        "id": (raw.get("guid") or {}).get("text") or raw.get("link"),
        "title": title,
        "date": raw.get("pub_date"),
        "link": raw.get("link"),
        "source": raw.get("source"),
        "kind": classify_patch(title, blocks),
        "changes": sum(1 for block in blocks if block["type"] == "item"),
        "blocks": blocks,
    }


async def get_patches() -> list[dict]:
    raw = await api.get_json("/v2/patches", ttl=1800)
    patches = [to_patch(p) for p in raw]
    # ISO-даты можно сравнивать как строки: "2026-11-30..." > "2026-11-26..."
    patches.sort(key=lambda p: p["date"] or "", reverse=True)
    return patches


@router.get("")
async def list_patches():
    return await get_patches()


@router.get("/latest")
async def latest_patch():
    patches = await get_patches()
    if not patches:
        raise HTTPException(404, "Патчей пока нет")
    return {key: value for key, value in patches[0].items() if key != "blocks"}
