from app.meta import build_item_stages, rate_heroes, smoothed_win_rate, stage_for, tier_for


def hero(hero_id, matches, wins):
    return {"hero_id": hero_id, "matches": matches, "wins": wins, "total_kills": 10, "total_deaths": 5, "total_assists": 10}


def test_tier_boundaries():
    assert tier_for(100) == "S"
    assert tier_for(80) == "S"
    assert tier_for(79) == "A"
    assert tier_for(50) == "B"
    assert tier_for(34) == "D"


def test_smoothing_pulls_small_samples_to_fifty_percent():
    assert 0.5 < smoothed_win_rate(9, 10) < 0.53
    assert abs(smoothed_win_rate(5500, 10000) - 0.55) < 0.002


def test_strong_and_popular_hero_is_on_top():
    stats = [hero(1, 3000, 1700), hero(2, 1000, 480), hero(3, 600, 270)]
    rated = rate_heroes(stats)
    assert [h["hero_id"] for h in rated] == [1, 2, 3]
    assert rated[0]["rating"] == 100 and rated[0]["tier"] == "S"
    assert rated[-1]["tier"] == "D"


def test_rating_fields():
    rated = rate_heroes([hero(1, 1200, 600), hero(2, 1200, 660)])
    best = rated[0]
    assert best["hero_id"] == 2
    assert best["win_rate"] == 55.0
    assert best["pick_rate"] == 600.0
    assert best["kda"] == 4.0


def test_empty_stats():
    assert rate_heroes([]) == []


def test_items_split_by_stage_and_rare_items_dropped():
    items_map = {
        1: {"id": 1, "name": "Ранний"},
        2: {"id": 2, "name": "Средний"},
        3: {"id": 3, "name": "Поздний"},
        4: {"id": 4, "name": "Редкий"},
    }
    item_stats = [
        {"item_id": 1, "matches": 900, "wins": 450, "avg_buy_time_s": 120},
        {"item_id": 2, "matches": 500, "wins": 300, "avg_buy_time_s": 900},
        {"item_id": 3, "matches": 300, "wins": 180, "avg_buy_time_s": 2000},
        {"item_id": 4, "matches": 10, "wins": 9, "avg_buy_time_s": 900},  # 1% матчей — отбрасываем
        {"item_id": 99, "matches": 900, "wins": 450, "avg_buy_time_s": 60},  # не предмет магазина
    ]
    stages = {s["key"]: s["items"] for s in build_item_stages(item_stats, items_map, hero_matches=1000)}
    assert [i["name"] for i in stages["early"]] == ["Ранний"]
    assert [i["name"] for i in stages["mid"]] == ["Средний"]
    assert [i["name"] for i in stages["late"]] == ["Поздний"]
    assert stages["early"][0]["share"] == 90.0
    assert stages["mid"][0]["win_rate"] == 60.0


def test_stage_boundaries():
    assert stage_for(0) == "early"
    assert stage_for(599) == "early"
    assert stage_for(600) == "mid"
    assert stage_for(1500) == "late"
