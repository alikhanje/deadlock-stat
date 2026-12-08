from app.hero_builds import common_final_build, final_expensive_items

ITEMS = {
    1: {"id": 1, "name": "Cheap", "cost": 800},
    2: {"id": 2, "name": "Toxic Bullets", "cost": 3200},
    3: {"id": 3, "name": "Ricochet", "cost": 6400},
    4: {"id": 4, "name": "Dispel Magic", "cost": 3200},
    5: {"id": 5, "name": "Spirit Rend", "cost": 6400},
}


def buy(item_id, time_s, sold_s=0):
    return {"item_id": item_id, "game_time_s": time_s, "sold_time_s": sold_s}


def test_final_items_keep_only_expensive_unsold():
    player = {"items": [buy(1, 60), buy(2, 600), buy(4, 700, sold_s=1500), buy(3, 1400), buy(999, 30)]}
    assert final_expensive_items(player, ITEMS) == {2: 600, 3: 1400}


def test_rebought_item_counts_with_last_purchase_time():
    player = {"items": [buy(2, 600, sold_s=900), buy(2, 1200)]}
    assert final_expensive_items(player, ITEMS) == {2: 1200}


def test_common_build_ranks_by_frequency_and_orders_core_by_buy_time():
    players = [
        {"items": [buy(2, 600), buy(3, 1500), buy(4, 900)]},
        {"items": [buy(2, 500), buy(3, 1300), buy(5, 2000)]},
        {"items": [buy(2, 700), buy(4, 1100)]},
        {"items": [buy(2, 600)]},
    ]
    build = common_final_build(players, ITEMS, core_size=3, extra_size=2)
    assert [(i["name"], i["share"], i["avg_buy_s"]) for i in build["core"]] == [
        ("Toxic Bullets", 100, 600),
        ("Dispel Magic", 50, 1000),
        ("Ricochet", 50, 1400),
    ]
    assert [(i["name"], i["share"]) for i in build["extra"]] == [("Spirit Rend", 25)]


def test_common_build_with_no_expensive_items():
    assert common_final_build([{"items": [buy(1, 60)]}], ITEMS) == {"core": [], "extra": []}
