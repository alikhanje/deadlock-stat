import re

ROLES = [
    {
        "key": "spirit_carry",
        "title": "Спирит Керри",
        "heroes": ["Mina", "Pocket", "Lady Geist", "Celeste", "Seven", "Mirage", "Victor", "Infernus"],
    },
    {
        "key": "gun_carry",
        "title": "Ган Керри",
        "heroes": ["Venator", "Warden", "Haze", "Wraith", "Shiv", "Vyper", "Ivy", "McGinnis", "Graves", "Rat King"],
    },
    {
        "key": "support",
        "title": "Саппорты",
        "heroes": ["Violet", "Rem", "Paige", "Solomon", "Dynamo", "Nurse Harrow", "Kelvin", "Viscous", "Sinclair"],
    },
    {
        "key": "tank",
        "title": "Танки",
        "heroes": ["Billy", "Abrams", "Warden", "Mo Krill", "Bebop", "Shiv", "Rat King", "Yamato", "Baba"],
    },
]

FLEX = {"key": "flex", "title": "Флекс"}


def normalize(name: str) -> str:
    return re.sub(r"[^a-z0-9]", "", name.lower())


def group_by_roles(heroes: list[dict], roles: list[dict] = ROLES) -> tuple[list[dict], list[str]]:
    by_name = {normalize(h["name"]): h["hero_id"] for h in heroes}
    placed = set()
    unknown = []
    categories = []

    for role in roles:
        wanted = set()
        for name in role["heroes"]:
            hero_id = by_name.get(normalize(name))
            if hero_id is None:
                unknown.append(name)
            else:
                wanted.add(hero_id)
        placed |= wanted
        categories.append({
            "key": role["key"],
            "title": role["title"],
            "hero_ids": [h["hero_id"] for h in heroes if h["hero_id"] in wanted],
        })

    flex = [h["hero_id"] for h in heroes if h["hero_id"] not in placed]
    if flex:
        categories.append({**FLEX, "hero_ids": flex})
    return categories, unknown
