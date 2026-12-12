from xml.sax.saxutils import escape

from fastapi import APIRouter, Request
from fastapi.responses import PlainTextResponse, Response

from app import deadlock_client as api

router = APIRouter(tags=["seo"])

STATIC_PAGES = ["/", "/heroes", "/builds", "/leaderboard", "/patches"]


def site_url(request: Request) -> str:
    scheme = request.headers.get("x-forwarded-proto") or request.url.scheme
    host = request.headers.get("x-forwarded-host") or request.headers.get("host") or request.url.netloc
    return f"{scheme}://{host}"


def build_robots(base: str) -> str:
    return f"User-agent: *\nAllow: /\n\nSitemap: {base}/sitemap.xml\n"


def build_sitemap(base: str, slugs: list[str]) -> str:
    paths = STATIC_PAGES + [f"/builds/{slug}" for slug in sorted(slugs)]
    urls = "".join(f"  <url><loc>{escape(base + path)}</loc></url>\n" for path in paths)
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{urls}"
        "</urlset>\n"
    )


@router.get("/robots.txt", include_in_schema=False)
async def robots(request: Request):
    return PlainTextResponse(build_robots(site_url(request)))


@router.get("/sitemap.xml", include_in_schema=False)
async def sitemap(request: Request):
    heroes = await api.get_heroes_map()
    body = build_sitemap(site_url(request), [hero["slug"] for hero in heroes.values()])
    return Response(body, media_type="application/xml")
