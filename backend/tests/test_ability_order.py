from app.ability_order import most_common_order

A, B, C = 1, 2, 3


def node(abilities, matches, wins=None, time_s=0):
    return {
        "abilities": abilities,
        "matches": matches,
        "wins": wins if wins is not None else matches // 2,
        "avg_upgrade_time_s": time_s,
    }


NODES = [
    node([A], 60),
    node([B], 40),
    node([A, A], 45),
    node([A, B], 15),
    node([A, A, B], 30, wins=18, time_s=110),
    node([A, A, C], 15),
    node([B, B], 40),
]


def test_follows_most_popular_branch_with_took_percent():
    order = most_common_order(NODES)
    assert order["total"] == 100
    assert [s["ability_id"] for s in order["steps"]] == [A, A, B]
    assert [s["took"] for s in order["steps"]] == [60, 75, 67]
    assert order["steps"][2]["avg_time_s"] == 110


def test_opener_stats_from_third_step():
    opener = most_common_order(NODES)["opener"]
    assert opener == {"abilities": [A, A, B], "win_rate": 60.0, "share": 30, "matches": 30}


def test_stops_at_max_steps():
    assert len(most_common_order(NODES, max_steps=2)["steps"]) == 2


def test_stops_when_path_splits_too_much():
    nodes = [node([A], 100), node([A, B], 90), node([A, B, C], 20), node([A, B, A], 15)]
    assert [s["ability_id"] for s in most_common_order(nodes)["steps"]] == [A, B]


def test_short_tree_has_no_opener():
    order = most_common_order([node([A], 10), node([A, B], 8)])
    assert len(order["steps"]) == 2
    assert order["opener"] is None


def test_empty_tree():
    assert most_common_order([]) is None
