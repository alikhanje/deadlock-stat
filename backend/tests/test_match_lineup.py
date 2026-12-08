from app.routers.builds import match_lineup

HEROES = {1: {"name": "Haze", "slug": "haze", "image": "haze.png"}, 2: {"name": "Lash", "slug": "lash", "image": "lash.png"}}


def test_lineup_splits_allies_and_enemies_and_marks_player():
    players = [
        {"hero_id": 2, "team": "Team1", "player_slot": 7},
        {"hero_id": 1, "team": "Team0", "player_slot": 2},
        {"hero_id": 2, "team": "Team0", "player_slot": 1},
    ]
    me = players[1]
    lineup = match_lineup({"players": players}, me, HEROES)
    assert [(h["name"], h["is_player"]) for h in lineup["allies"]] == [("Lash", False), ("Haze", True)]
    assert [h["name"] for h in lineup["enemies"]] == ["Lash"]


def test_lineup_unknown_hero_and_numeric_teams():
    players = [{"hero_id": 99, "team": 0, "player_slot": 1}, {"hero_id": 1, "team": 1, "player_slot": 2}]
    lineup = match_lineup({"players": players}, players[0], HEROES)
    assert lineup["allies"] == [{"name": "Герой 99", "slug": None, "image": None, "is_player": True}]
    assert lineup["enemies"][0]["slug"] == "haze"