from app.routers.players import build_hero_stats, confident_win_rate, pick_signature


def hero(hero_id, matches, wins):
    return {"hero_id": hero_id, "matches": matches, "wins": wins}


def test_confident_win_rate_penalizes_small_samples():
    assert 0.40 < confident_win_rate(3, 3) < 0.48
    assert confident_win_rate(70, 100) > confident_win_rate(7, 10)
    assert confident_win_rate(0, 0) == 0.0


def test_main_hero_with_many_games_beats_slightly_better_minor_one():
    stats = [hero("yamato", 308, 157), hero("ivy", 65, 35), hero("other", 267, 120)]
    picked, _ = pick_signature(stats, 640)
    assert picked["hero_id"] == "yamato"


def test_better_main_hero_beats_slightly_more_played():
    stats = [hero("wraith", 15, 4), hero("haze", 14, 10), hero("other", 61, 32)]
    picked, reason = pick_signature(stats, 90)
    assert picked["hero_id"] == "haze"
    assert reason == "best_main"


def test_lucky_streak_on_rare_hero_is_not_signature():
    stats = [hero("main", 40, 22), hero("lucky", 4, 4), hero("other", 56, 28)]
    picked, _ = pick_signature(stats, 100)
    assert picked["hero_id"] in {"main", "other"}
    assert picked["hero_id"] != "lucky"


def test_falls_back_to_most_played_when_no_main_hero():
    stats = [hero("a", 3, 1), hero("b", 3, 3), hero("c", 2, 1)]
    picked, reason = pick_signature(stats, 8)
    assert picked["hero_id"] == "a"
    assert reason == "most_played"


def test_no_matches_no_signature():
    assert pick_signature([], 0) is None


def test_hero_stats_sorted_by_matches_with_wins():
    history = [
        {"hero_id": 1, "match_result": 0, "player_team": 0, "player_kills": 5, "player_deaths": 2, "player_assists": 3},
        {"hero_id": 2, "match_result": 1, "player_team": 0, "player_kills": 1, "player_deaths": 4, "player_assists": 2},
        {"hero_id": 2, "match_result": 0, "player_team": 0, "player_kills": 2, "player_deaths": 1, "player_assists": 6},
    ]
    stats = build_hero_stats(history, {})
    assert [(s["hero_id"], s["matches"], s["wins"]) for s in stats] == [(2, 2, 1), (1, 1, 1)]
