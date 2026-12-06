from app.meta import (
    build_item_stages,
    hero_table,
    rate_heroes,
    smoothed_win_rate,
    stage_for,
    tier_for,
    win_rate_changes,
)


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


def test_win_rate_changes_sorted_by_gain_and_skips_small_samples():
    before = [hero(1, 5000, 2500), hero(2, 5000, 2600), hero(3, 5000, 2400), hero(4, 100, 30)]
    after = [hero(1, 4000, 2200), hero(2, 4000, 2000), hero(3, 4000, 2000), hero(4, 4000, 3000), hero(5, 4000, 3000)]
    changes = win_rate_changes(before, after, min_matches=2000)
    assert [c["hero_id"] for c in changes] == [1, 3, 2]
    assert changes[0] == {"hero_id": 1, "matches": 4000, "win_rate": 55.0, "previous_win_rate": 50.0, "change": 5.0}
    assert changes[2]["change"] == -2.0


def test_win_rate_changes_limit():
    stats = [hero(i, 3000, 1500) for i in range(10)]
    assert len(win_rate_changes(stats, stats, min_matches=1, limit=6)) == 6


def test_hero_table_pick_rate_counts_twelve_players_per_match():
    rows = hero_table([hero(1, 100, 50), hero(2, 50, 30), hero(3, 1050, 500), hero(4, 0, 0)])
    assert [r["hero_id"] for r in rows] == [1, 2, 3]  # герой без матчей пропущен
    assert rows[0]["pick_rate"] == 100.0  # был в каждом матче
    assert rows[1]["pick_rate"] == 50.0
    assert rows[1]["win_rate"] == 60.0
    assert rows[0]["kda"] == 4.0