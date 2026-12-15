from app.community_builds import build_name, top_builds


def row(build_id, matches, wins):
    return {"hero_build_id": build_id, "matches": matches, "wins": wins}


def test_top_builds_sorted_by_matches_and_limited():
    stats = [row(1, 20, 10), row(2, 386, 231), row(3, 0, 0), row(4, 81, 43)]
    assert top_builds(stats, limit=2) == [
        {"id": 2, "matches": 386, "win_rate": 59.8},
        {"id": 4, "matches": 81, "win_rate": 53.1},
    ]


def test_top_builds_without_stats():
    assert top_builds([]) == []


def test_build_name():
    assert build_name([{"hero_build": {"name": " lomein build "}}]) == "lomein build"
    assert build_name([{"hero_build": {"name": ""}}]) is None
    assert build_name([]) is None
