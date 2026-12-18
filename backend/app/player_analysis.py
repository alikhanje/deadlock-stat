import math

BASELINE_MATCHES = 100
MIN_BASELINE = 10
HERO_BASELINE_MIN = 5
MIN_CURVE_SAMPLES = 30
FLAT_MATCH = 10

PLAYED_MODES = {1, 4}
TOP_TIER = 11


def is_playable(match: dict) -> bool:
    return (
        match.get("match_mode") in PLAYED_MODES
        and match.get("game_mode", 1) == 1
        and match.get("match_duration_s", 0) > 0
    )


def trend(diff: float | None, flat: float = FLAT_MATCH) -> dict:
    if diff is None or abs(diff) < flat:
        return {"direction": "flat", "good": None}
    return {"direction": "up" if diff > 0 else "down", "good": diff > 0}


def rates(matches: list[dict]) -> dict:
    total = sum(m["match_duration_s"] for m in matches) / 60
    return {
        "souls": sum(m["net_worth"] for m in matches) / total,
        "takedowns": sum(m["player_kills"] + m["player_assists"] for m in matches) / total,
        "deaths": sum(m["player_deaths"] for m in matches) / total,
    }


def clamp(value: float, low: float = 0.25, high: float = 4.0) -> float:
    return min(max(value, low), high)


def match_score(match: dict, norm: dict) -> int | None:
    length = match["match_duration_s"] / 60
    if norm["souls"] <= 0 or length <= 0:
        return None
    ratios = [
        match["net_worth"] / length / norm["souls"],
        (match["player_kills"] + match["player_assists"] + 1) / (norm["takedowns"] * length + 1),
        (norm["deaths"] * length + 1) / (match["player_deaths"] + 1),
    ]
    score = math.exp(sum(math.log(clamp(r)) for r in ratios) / len(ratios))
    return round((score - 1) * 100)


def usual_norm(match: dict, older: list[dict]) -> tuple[dict, bool] | None:
    if len(older) < MIN_BASELINE:
        return None
    same_hero = [m for m in older if m["hero_id"] == match["hero_id"]]
    if len(same_hero) >= HERO_BASELINE_MIN:
        return rates(same_hero), True
    return rates(older), False


def form_by_match(history: list[dict], match_ids: set[int]) -> dict[int, dict]:
    games = [m for m in history if is_playable(m)]
    result = {}
    for i, match in enumerate(games):
        if match["match_id"] not in match_ids:
            continue
        found = usual_norm(match, games[i + 1 : i + 1 + BASELINE_MATCHES])
        if found is None:
            continue
        norm, by_hero = found
        score = match_score(match, norm)
        if score is not None:
            result[match["match_id"]] = {"score": score, "by_hero": by_hero, **trend(score)}
    return result


def badge_range(badge: int | None) -> tuple[int, int] | None:
    if not badge:
        return None
    tier = badge // 10
    low = max(tier - 1, 1)
    high = min(tier + 1, TOP_TIER)
    return low * 10 + 1, high * 10 + 6


def curve_value(points: list[dict], field: str, seconds: float) -> float | None:
    usable = sorted(
        (p["game_time"], p[field])
        for p in points
        if p.get(field) is not None and p.get("samples", 0) >= MIN_CURVE_SAMPLES and p["game_time"] > 0
    )
    if not usable or seconds <= 0:
        return None
    first_time, first_value = usable[0]
    if seconds <= first_time:
        return first_value * seconds / first_time
    last_time, last_value = usable[-1]
    if seconds >= last_time:
        return last_value * seconds / last_time
    for (t0, v0), (t1, v1) in zip(usable, usable[1:]):
        if t0 <= seconds <= t1:
            return v0 + (v1 - v0) * (seconds - t0) / (t1 - t0)
    return None


def souls_vs_peers(match: dict, points: list[dict]) -> dict | None:
    if not points or not is_playable(match):
        return None
    expected = curve_value(points, "net_worth_avg", match["match_duration_s"])
    if not expected:
        return None
    diff = round((match["net_worth"] / expected - 1) * 100)
    return {"peers": round(expected), "diff": diff, **trend(diff)}
