TOP_SIZE = 5


def top_builds(stats: list[dict], limit: int = TOP_SIZE) -> list[dict]:
    played = [row for row in stats if row["matches"] > 0]
    ranked = sorted(played, key=lambda row: (-row["matches"], row["hero_build_id"]))
    return [
        {
            "id": row["hero_build_id"],
            "matches": row["matches"],
            "win_rate": round(row["wins"] / row["matches"] * 100, 1),
        }
        for row in ranked[:limit]
    ]


def build_name(found: list[dict]) -> str | None:
    if not found:
        return None
    return (found[0]["hero_build"].get("name") or "").strip() or None
