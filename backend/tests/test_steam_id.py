r"""
Тесты для разбора ID. Запуск из папки backend:
    .\.venv\Scripts\python -m pytest

pytest сам находит функции, начинающиеся с test_, и запускает их.
assert — «утверждаю, что это правда»; если нет, тест падает и показывает, что пошло не так.
"""

from app.steam_id import parse_player_query, steam64_to_account_id


def test_steam64_conversion():
    assert steam64_to_account_id(76561198024580080) == 64314352


def test_account_id_as_is():
    assert parse_player_query("64314352") == 64314352


def test_steam64():
    assert parse_player_query("76561198024580080") == 64314352


def test_profile_url():
    assert parse_player_query("https://steamcommunity.com/profiles/76561198024580080/") == 64314352


def test_spaces_are_ignored():
    assert parse_player_query("  64314352  ") == 64314352


def test_nickname_is_not_an_id():
    assert parse_player_query("Haze") is None


def test_vanity_url_is_not_an_id():
    # Ссылки вида /id/<имя> без ключа Steam API не распознать — ищем как ник
    assert parse_player_query("https://steamcommunity.com/id/somebody/") is None


def test_zero_and_too_big_numbers():
    assert parse_player_query("0") is None
    assert parse_player_query("99999999999") is None
