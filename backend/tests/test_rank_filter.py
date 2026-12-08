from app.routers.heroes import badge_range, rank_option


def test_no_rank_means_all_ranks():
    assert badge_range(None) is None


def test_rank_covers_all_its_subranks():
    assert badge_range(7) == (71, 76)
    assert badge_range(11) == (111, 116)


def test_rank_option_keeps_only_needed_fields():
    info = {
        "tier": 11,
        "name": "Eternus",
        "color": "#5CE9A9",
        "images": {"small_subrank1_webp": "icon", "large": "big"},
    }
    assert rank_option(info) == {"tier": 11, "name": "Eternus", "color": "#5CE9A9", "image": "icon"}


def test_total_matches_divides_players_by_twelve():
    from app.routers.heroes import total_matches

    stats = [{"hero_id": 1, "matches": 7}, {"hero_id": 2, "matches": 5}, {"hero_id": 3}]
    assert total_matches(stats) == 1
    assert total_matches([]) == 0
