from app.player_analysis import (
    badge_range,
    curve_value,
    form_by_match,
    match_score,
    rates,
    souls_vs_peers,
    trend,
)


def match(match_id=1, hero_id=1, kills=5, deaths=5, assists=10, souls=30000, minutes=30, mode=4):
    return {
        "match_id": match_id,
        "hero_id": hero_id,
        "player_kills": kills,
        "player_deaths": deaths,
        "player_assists": assists,
        "net_worth": souls,
        "match_duration_s": minutes * 60,
        "match_mode": mode,
        "game_mode": 1,
    }


def older(count, start=100, **kwargs):
    return [match(match_id=start + i, **kwargs) for i in range(count)]


def test_trend_respects_threshold():
    assert trend(12) == {"direction": "up", "good": True}
    assert trend(-12) == {"direction": "down", "good": False}
    assert trend(4) == {"direction": "flat", "good": None}
    assert trend(None) == {"direction": "flat", "good": None}


def test_match_score_is_zero_for_usual_game_and_signed_otherwise():
    usual = match()
    norm = rates([usual])
    assert match_score(usual, norm) == 0
    assert match_score(match(kills=12, deaths=2, souls=42000), norm) > 10
    assert match_score(match(kills=1, deaths=12, souls=20000), norm) < -10


def test_form_compares_with_older_games_on_same_hero():
    history = [match(match_id=1, souls=40000)] + older(6, souls=40000) + older(10, start=200, hero_id=2, souls=20000)
    form = form_by_match(history, {1})
    assert form[1]["by_hero"] is True
    assert form[1]["direction"] == "flat"


def test_form_falls_back_to_all_heroes():
    history = [match(match_id=1, hero_id=3, kills=12, deaths=2, souls=42000)] + older(12)
    form = form_by_match(history, {1})
    assert form[1]["by_hero"] is False
    assert form[1]["direction"] == "up" and form[1]["good"] is True


def test_form_needs_enough_older_games_and_skips_bot_matches():
    history = [match(match_id=1), match(match_id=2, mode=6)] + older(12)
    assert 2 not in form_by_match(history, {1, 2})
    assert form_by_match([match(match_id=1)] + older(5), {1}) == {}


def test_badge_range_covers_neighbour_ranks():
    assert badge_range(73) == (61, 86)
    assert badge_range(116) == (101, 116)
    assert badge_range(12) == (11, 26)
    assert badge_range(None) is None


CURVE = [
    {"game_time": 600, "samples": 500, "net_worth_avg": 10000},
    {"game_time": 1800, "samples": 500, "net_worth_avg": 30000},
    {"game_time": 2400, "samples": 10, "net_worth_avg": 99999},
]


def test_curve_value_interpolates_and_skips_thin_points():
    assert curve_value(CURVE, "net_worth_avg", 1200) == 20000
    assert curve_value(CURVE, "net_worth_avg", 300) == 5000
    assert curve_value(CURVE, "net_worth_avg", 2700) == 45000
    assert curve_value([], "net_worth_avg", 1200) is None


def test_souls_vs_peers():
    assert souls_vs_peers(match(souls=33000), CURVE) == {"peers": 30000, "diff": 10, "direction": "up", "good": True}
    assert souls_vs_peers(match(souls=24000), CURVE)["good"] is False
    assert souls_vs_peers(match(souls=31000), CURVE)["direction"] == "flat"
    assert souls_vs_peers(match(), []) is None
    assert souls_vs_peers(match(mode=6), CURVE) is None
