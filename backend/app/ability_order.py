MAX_STEPS = 16
OPENER_STEPS = 3
MIN_TOOK = 30


def most_common_order(nodes: list[dict], max_steps: int = MAX_STEPS) -> dict | None:
    by_prefix = {tuple(n["abilities"]): n for n in nodes if n.get("abilities")}
    children = {}
    for prefix, node in by_prefix.items():
        children.setdefault(prefix[:-1], []).append(node)

    first_step = children.get((), [])
    total = sum(n["matches"] for n in first_step)
    if total == 0:
        return None

    steps = []
    prefix, parent_matches = (), total
    while len(steps) < max_steps and children.get(prefix):
        best = max(children[prefix], key=lambda n: (n["matches"], -n["abilities"][-1]))
        took = round(best["matches"] / parent_matches * 100)
        if steps and took < MIN_TOOK:
            break
        steps.append({
            "ability_id": best["abilities"][-1],
            "took": took,
            "matches": best["matches"],
            "avg_time_s": round(best.get("avg_upgrade_time_s") or 0),
        })
        prefix, parent_matches = tuple(best["abilities"]), best["matches"]

    opener_node = by_prefix.get(prefix[:OPENER_STEPS]) if len(prefix) >= OPENER_STEPS else None
    opener = None
    if opener_node:
        opener = {
            "abilities": list(prefix[:OPENER_STEPS]),
            "win_rate": round(opener_node["wins"] / opener_node["matches"] * 100, 1),
            "share": round(opener_node["matches"] / total * 100),
            "matches": opener_node["matches"],
        }
    return {"total": total, "steps": steps, "opener": opener}
