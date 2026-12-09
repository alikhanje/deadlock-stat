from app.hero_roles import group_by_roles, normalize


def hero(hero_id, name):
    return {"hero_id": hero_id, "name": name}


HEROES = [hero(1, "Haze"), hero(2, "Mo & Krill"), hero(3, "Warden"), hero(4, "Kelvin"), hero(5, "Lash")]


def test_normalize_ignores_case_spaces_and_symbols():
    assert normalize("Mo & Krill") == normalize("Mo Krill") == normalize("mo&krill") == "mokrill"
    assert normalize("ivy") == normalize("Ivy")


def test_heroes_go_to_their_roles_in_rating_order():
    roles = [
        {"key": "gun", "title": "Ган", "heroes": ["Warden", "haze"]},
        {"key": "tank", "title": "Танки", "heroes": ["Mo Krill", "Warden"]},
    ]
    categories, unknown = group_by_roles(HEROES, roles)
    by_key = {c["key"]: c["hero_ids"] for c in categories}
    assert by_key["gun"] == [1, 3]
    assert by_key["tank"] == [2, 3]
    assert unknown == []


def test_everyone_else_is_flex():
    roles = [{"key": "gun", "title": "Ган", "heroes": ["Haze"]}]
    categories, _ = group_by_roles(HEROES, roles)
    assert categories[-1]["key"] == "flex"
    assert categories[-1]["hero_ids"] == [2, 3, 4, 5]


def test_unknown_names_are_reported():
    roles = [{"key": "gun", "title": "Ган", "heroes": ["Haze", "Hazee"]}]
    _, unknown = group_by_roles(HEROES, roles)
    assert unknown == ["Hazee"]


def test_no_flex_when_everyone_placed():
    roles = [{"key": "all", "title": "Все", "heroes": [h["name"] for h in HEROES]}]
    categories, _ = group_by_roles(HEROES, roles)
    assert [c["key"] for c in categories] == ["all"]
