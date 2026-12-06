import math

TIERS = [(80, "S"), (65, "A"), (50, "B"), (35, "C"), (0, "D")]

PRIOR_MATCHES = 200

WIN_RATE_WEIGHT = 0.6
PICK_RATE_WEIGHT = 0.4

STAGES = [
    ("early", "Ранние предметы", 0, 10 * 60),
    ("mid", "Середина игры", 10 * 60, 25 * 60),
    ("late", "Поздние предметы", 25 * 60, math.inf),
]


def smoothed_win_rate(wins: int, matches: int, prior: int = PRIOR_MATCHES) -> float:
    return (wins + prior * 0.5) / (matches + prior)


def tier_for(rating: int) -> str:
    for threshold, tier in TIERS:
        if rating >= threshold:
            return tier
    return TIERS[-1][1]


def rate_heroes(stats: list[dict]) -> list[dict]:
    rows = [s for s in stats if s.get("matches", 0) > 0]
    if not rows:
        return []

    total_games = sum(s["matches"] for s in rows) / 12  # в матче 12 игроков
    win_rates = {s["hero_id"]: smoothed_win_rate(s["wins"], s["matches"]) for s in rows}
    pick_rates = {s["hero_id"]: s["matches"] / total_games for s in rows}

    low, high = min(win_rates.values()), max(win_rates.values())
    top_pick = max(pick_rates.values())

    result = []
    for s in rows:
        hero_id = s["hero_id"]
        wr_norm = (win_rates[hero_id] - low) / (high - low) if high > low else 0.5
        pr_norm = math.sqrt(pick_rates[hero_id] / top_pick)
        rating = round(100 * (WIN_RATE_WEIGHT * wr_norm + PICK_RATE_WEIGHT * pr_norm))
        kills, deaths, assists = s.get("total_kills", 0), s.get("total_deaths", 0), s.get("total_assists", 0)
        result.append({
            "hero_id": hero_id,
            "matches": s["matches"],
            "win_rate": round(s["wins"] / s["matches"] * 100, 1),
            "pick_rate": round(pick_rates[hero_id] * 100, 1),
            "kda": round((kills + assists) / max(deaths, 1), 2),
            "rating": rating,
            "tier": tier_for(rating),
        })

    result.sort(key=lambda h: h["rating"], reverse=True)
    return result


def stage_for(buy_time_s: float) -> str:
    for key, _title, start, end in STAGES:
        if start <= buy_time_s < end:
            return key
    return STAGES[-1][0]


def build_item_stages(
    item_stats: list[dict], items_map: dict, hero_matches: int, per_stage: int = 8, min_share: float = 3.0
) -> list[dict]:
    stages = {key: [] for key, *_ in STAGES}
    for s in item_stats:
        item = items_map.get(s["item_id"])
        if item is None or not s.get("matches") or not hero_matches:
            continue
        share = min(s["matches"] / hero_matches * 100, 100)
        if share < min_share:
            continue
        buy_time = s.get("avg_buy_time_s") or 0
        stages[stage_for(buy_time)].append({
            **item,
            "share": round(share, 1),
            "win_rate": round(s["wins"] / s["matches"] * 100, 1),
            "avg_buy_time_s": round(buy_time),
        })

    return [
        {
            "key": key,
            "title": title,
            "items": sorted(stages[key], key=lambda i: i["share"], reverse=True)[:per_stage],
        }
        for key, title, *_ in STAGES
    ]
