from app.routers.leaderboard import MAX_CANDIDATES, resolve_account


def rank(badge, last_start=0):
    return {"badge": badge, "last_match": {"start_time": last_start} if last_start else None}


def test_single_candidate_is_taken_even_without_rank():
    assert resolve_account([42], {}) == 42


def test_highest_rank_wins_among_candidates():
    ranks = {1: rank(74, 100), 2: rank(116, 200), 3: rank(45, 300), 4: rank(0)}
    assert resolve_account([1, 2, 3, 4], ranks) == 2


def test_equal_rank_prefers_recent_player():
    ranks = {1: rank(115, 100), 2: rank(115, 900)}
    assert resolve_account([1, 2], ranks) == 2


def test_unknown_when_nobody_has_rank():
    assert resolve_account([1, 2, 3], {1: rank(0), 2: rank(0)}) is None


def test_too_many_namesakes_are_not_guessed():
    candidates = list(range(MAX_CANDIDATES + 1))
    assert resolve_account(candidates, {0: rank(116, 1)}) is None


def test_no_candidates():
    assert resolve_account([], {}) is None
