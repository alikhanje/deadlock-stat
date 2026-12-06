from fastapi import APIRouter

from app import deadlock_client as api
from app.patch_notes import parse_patch_html

router = APIRouter(prefix="/api/patches", tags=["patches"])


@router.get("")
async def list_patches():
    raw = await api.get_json("/v2/patches", ttl=1800)
    patches = [
        {
            "id": (p.get("guid") or {}).get("text") or p.get("link"),
            "title": (p.get("title") or "Обновление").strip(),
            "date": p.get("pub_date"),
            "link": p.get("link"),
            "source": p.get("source"),
            "blocks": parse_patch_html(p.get("content")),
        }
        for p in raw
    ]
    # ISO-даты можно сравнивать как строки: "2026-11-30..." > "2026-11-26..."
    patches.sort(key=lambda p: p["date"] or "", reverse=True)
    return patches
