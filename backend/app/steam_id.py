import re

STEAM64_BASE = 76561197960265728
MAX_ACCOUNT_ID = 2**32 - 1

_PROFILE_URL = re.compile(r"steamcommunity\.com/profiles/(\d{17})")


def steam64_to_account_id(steam64: int) -> int:
    return steam64 - STEAM64_BASE


def parse_player_query(query: str) -> int | None:
    query = query.strip()

    match = _PROFILE_URL.search(query)
    if match:
        return steam64_to_account_id(int(match.group(1)))

    if query.isdigit():
        number = int(query)
        if len(query) == 17 and number > STEAM64_BASE:
            return steam64_to_account_id(number)
        if 0 < number <= MAX_ACCOUNT_ID:
            return number

    return None
