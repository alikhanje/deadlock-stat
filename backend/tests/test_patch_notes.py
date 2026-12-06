from app.patch_notes import classify_patch, parse_patch_html


def test_steam_paragraphs_become_heading_and_items():
    html = (
        '<p class="bb_paragraph"><b>\\[ General ]</b></p><p class="bb_paragraph"></p>'
        '<p class="bb_paragraph">- Hero base health reduced by 8%</p>'
        '<p class="bb_paragraph">- Trooper damage increased by 10%</p>'
    )
    assert parse_patch_html(html) == [
        {"type": "heading", "text": "[ General ]"},
        {"type": "item", "text": "Hero base health reduced by 8%"},
        {"type": "item", "text": "Trooper damage increased by 10%"},
    ]


def test_br_splits_lines_and_bold_inside_text_is_not_heading():
    html = "<p>Season ends on <b>March 11th</b>.<br><br><b>Rank Reset</b><br>Ranks will be reset.</p>"
    assert parse_patch_html(html) == [
        {"type": "text", "text": "Season ends on March 11th."},
        {"type": "heading", "text": "Rank Reset"},
        {"type": "text", "text": "Ranks will be reset."},
    ]


def test_scripts_and_handlers_are_dropped_and_only_steam_images_kept():
    html = (
        '<img src="https://clan.fastly.steamstatic.com/images/1/a.png" onerror="alert(1)">'
        '<img src="https://evil.example.com/x.png">'
        "<p>Text &amp; more</p>"
    )
    assert parse_patch_html(html) == [
        {"type": "image", "src": "https://clan.fastly.steamstatic.com/images/1/a.png"},
        {"type": "text", "text": "Text & more"},
    ]


def test_image_fallback_is_kept_only_from_steam():
    steam = "https://clan.fastly.steamstatic.com/images/1/a"
    html = f'<img src="{steam}/english.png" data-fallback-src="{steam}.png"><img src="{steam}/b.png" data-fallback-src="https://evil.example.com/b.png">'
    assert parse_patch_html(html) == [
        {"type": "image", "src": f"{steam}/english.png", "fallback": f"{steam}.png"},
        {"type": "image", "src": f"{steam}/b.png"},
    ]


def test_forum_unfurl_keeps_only_snippet():
    html = (
        '<div class="bbWrapper"><div class="bbCodeBlock bbCodeBlock--unfurl js-unfurl fauxBlockLink">'
        '<div class="contentRow"><div class="contentRow-figure"><img src="https://clan.akamai.steamstatic.com/logo.png"></div>'
        '<div class="contentRow-main"><h3 class="contentRow-header"><a href="#">Deadlock - Steam News</a></h3>'
        '<div class="contentRow-snippet">[ General ] - Rift changes...</div>'
        '<div class="contentRow-minor">store.steampowered.com</div></div></div></div></div>'
    )
    assert parse_patch_html(html) == [{"type": "text", "text": "[ General ] - Rift changes..."}]


def test_list_items_and_h3_heading():
    html = '<div class="bb_h3">Heroes</div><ul class="bb_ul"><li>Haze: damage up</li><li>Lash: cooldown down</li></ul>'
    assert parse_patch_html(html) == [
        {"type": "heading", "text": "Heroes"},
        {"type": "item", "text": "Haze: damage up"},
        {"type": "item", "text": "Lash: cooldown down"},
    ]


def test_empty_content():
    assert parse_patch_html("") == []
    assert parse_patch_html(None) == []


def items(count):
    return [{"type": "item", "text": "change"}] * count


def test_classify_patch():
    assert classify_patch("Minor Update - 11-30-2026", items(3)) == "minor"
    assert classify_patch("Hotfix", []) == "minor"
    assert classify_patch("Minor Update - 11-26-2026", items(279)) == "major"
    assert classify_patch("Halloween 2026 + Gameplay Update", items(20)) == "major"