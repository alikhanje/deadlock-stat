from app.routers.matches import item_timeline

ITEMS = {
    10: {"id": 10, "name": "Extended Magazine", "slot": "weapon", "tier": 1},
    20: {"id": 20, "name": "Titanic Magazine", "slot": "weapon", "tier": 3},
    30: {"id": 30, "name": "Extra Regen", "slot": "vitality", "tier": 1},
    40: {"id": 40, "name": "Healbane", "slot": "vitality", "tier": 2},
}
COMPONENTS = {20: {10}}


def buy(item_id, time_s, sold_s=0, flags=0):
    return {"item_id": item_id, "game_time_s": time_s, "sold_time_s": sold_s, "flags": flags}


def test_purchases_are_sorted_by_time_even_if_api_mixes_them():
    player = {"items": [buy(40, 500), buy(30, 60), buy(10, 240)]}
    timeline = item_timeline(player, ITEMS)
    assert [(i["name"], i["bought_s"]) for i in timeline] == [
        ("Extra Regen", 60),
        ("Extended Magazine", 240),
        ("Healbane", 500),
    ]


def test_ability_upgrades_and_unknown_items_are_skipped():
    player = {"items": [buy(999, 13), buy(30, 60)]}
    assert [i["name"] for i in item_timeline(player, ITEMS)] == ["Extra Regen"]


def test_upgraded_component_stays_in_history_with_target_name():
    player = {"items": [buy(10, 240, sold_s=994, flags=1), buy(20, 994)]}
    first, second = item_timeline(player, ITEMS, COMPONENTS)
    assert first["status"] == "upgraded"
    assert first["sold_s"] == 994
    assert first["upgraded_into"] == "Titanic Magazine"
    assert second["status"] == "kept"
    assert second["sold_s"] is None


def test_sold_item_stays_in_history():
    player = {"items": [buy(30, 60, sold_s=1500), buy(40, 1500)]}
    first, _ = item_timeline(player, ITEMS, COMPONENTS)
    assert first["status"] == "sold"
    assert first["upgraded_into"] is None


def test_upgrade_flag_without_matching_purchase_has_no_target():
    player = {"items": [buy(10, 240, sold_s=994, flags=1)]}
    (entry,) = item_timeline(player, ITEMS, COMPONENTS)
    assert entry["status"] == "upgraded"
    assert entry["upgraded_into"] is None


def test_rebought_item_appears_twice():
    player = {"items": [buy(30, 60, sold_s=600), buy(30, 900)]}
    timeline = item_timeline(player, ITEMS)
    assert [(i["bought_s"], i["status"]) for i in timeline] == [(60, "sold"), (900, "kept")]


def test_no_items():
    assert item_timeline({}, ITEMS) == []
    assert item_timeline({"items": None}, ITEMS) == []
