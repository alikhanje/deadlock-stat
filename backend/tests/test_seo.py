from app.routers.seo import build_robots, build_sitemap


def test_robots_points_to_sitemap():
    text = build_robots("https://example.com")
    assert "Allow: /" in text
    assert "Sitemap: https://example.com/sitemap.xml" in text


def test_sitemap_has_static_pages_and_heroes():
    xml = build_sitemap("https://example.com", ["lady-geist", "haze"])
    assert "<loc>https://example.com/</loc>" in xml
    assert "<loc>https://example.com/heroes</loc>" in xml
    assert xml.index("/builds/haze") < xml.index("/builds/lady-geist")


def test_sitemap_escapes_special_characters():
    xml = build_sitemap("https://example.com", ["a&b"])
    assert "/builds/a&amp;b" in xml
