from app.deadlock_client import hero_slug


def test_simple_name():
    assert hero_slug("Haze") == "haze"


def test_name_with_space():
    assert hero_slug("Lady Geist") == "lady-geist"


def test_name_with_symbols():
    assert hero_slug("Mo & Krill") == "mo-krill"
