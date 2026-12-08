from collections import defaultdict

MIN_COST = 3200
CORE_SIZE = 6
EXTRA_SIZE = 4


def final_expensive_items(player: dict, items_map: dict, min_cost: int = MIN_COST) -> dict[int, int]:
    final = {}
    for purchase in sorted(player.get("items") or [], key=lambda p: p.get("game_time_s") or 0):
        item = items_map.get(purchase.get("item_id"))
        if item is None or (item.get("cost") or 0) < min_cost or purchase.get("sold_time_s"):
            continue
        final[item["id"]] = purchase.get("game_time_s") or 0
    return final


def common_final_build(
    players: list[dict], items_map: dict, core_size: int = CORE_SIZE, extra_size: int = EXTRA_SIZE, min_cost: int = MIN_COST
) -> dict:
    total = len(players)
    counts: dict[int, int] = defaultdict(int)
    buy_times: dict[int, list[int]] = defaultdict(list)
    for player in players:
        for item_id, bought_s in final_expensive_items(player, items_map, min_cost).items():
            counts[item_id] += 1
            buy_times[item_id].append(bought_s)

    ranked = sorted(counts, key=lambda item_id: (-counts[item_id], item_id))

    def entry(item_id: int) -> dict:
        times = buy_times[item_id]
        return {
            **items_map[item_id],
            "share": round(counts[item_id] / total * 100),
            "avg_buy_s": round(sum(times) / len(times)),
        }

    core = sorted((entry(i) for i in ranked[:core_size]), key=lambda item: item["avg_buy_s"])
    extra = [entry(i) for i in ranked[core_size : core_size + extra_size]]
    return {"core": core, "extra": extra}
