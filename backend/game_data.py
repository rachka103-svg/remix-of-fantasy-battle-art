"""Static game catalog: fictional ninja characters, jutsu, campaign stages and combat helpers."""

# Element advantage ring + dark/light pair.
ELEMENT_ADVANTAGE = {
    "Fire": "Wind",
    "Wind": "Earth",
    "Earth": "Lightning",
    "Lightning": "Water",
    "Water": "Fire",
    "Dark": "Light",
    "Light": "Dark",
}

RARITY_TIERS = {"R": 1, "SR": 2, "SSR": 3, "UR": 4}

# ---------------------------------------------------------------------------
# Ninja catalog. All characters are original/fictional to avoid copyright.
# portrait paths are served statically from the frontend /ninjas folder.
# ---------------------------------------------------------------------------
NINJA_CATALOG = [
    {
        "id": "blaze",
        "name": "Blaze Akagi",
        "title": "Spark of the Crimson Leaf",
        "element": "Fire",
        "rarity": "R",
        "role": "Attacker",
        "lore": "A hot-headed genin whose fists ignite with every punch he throws.",
        "base_stats": {"hp": 820, "atk": 120, "def": 60, "spd": 95, "chakra": 100},
        "jutsus": [
            {"id": "blaze_basic", "name": "Ember Strike", "type": "attack", "power": 100, "chakra_cost": 0, "chakra_gain": 25, "element": "Fire", "description": "A swift burning punch. Builds chakra."},
            {"id": "blaze_fire", "name": "Searing Palm", "type": "attack", "power": 175, "chakra_cost": 40, "chakra_gain": 0, "element": "Fire", "description": "A blazing palm thrust dealing heavy fire damage."},
            {"id": "blaze_aoe", "name": "Flame Cyclone", "type": "aoe", "power": 130, "chakra_cost": 70, "chakra_gain": 0, "element": "Fire", "description": "Spins a vortex of fire hitting all enemies."},
        ],
    },
    {
        "id": "ripple",
        "name": "Ripple Mizuno",
        "title": "Tide Walker",
        "element": "Water",
        "rarity": "R",
        "role": "Attacker",
        "lore": "Calm and precise, she bends water into razor-sharp blades.",
        "base_stats": {"hp": 860, "atk": 112, "def": 66, "spd": 90, "chakra": 100},
        "jutsus": [
            {"id": "ripple_basic", "name": "Water Lash", "type": "attack", "power": 100, "chakra_cost": 0, "chakra_gain": 25, "element": "Water", "description": "A whip of water. Builds chakra."},
            {"id": "ripple_water", "name": "Razor Wave", "type": "attack", "power": 170, "chakra_cost": 40, "chakra_gain": 0, "element": "Water", "description": "A crescent water blade slicing one foe."},
            {"id": "ripple_heal", "name": "Healing Mist", "type": "heal", "power": 160, "chakra_cost": 60, "chakra_gain": 0, "element": "Water", "description": "Mends an ally's wounds with soothing mist."},
        ],
    },
    {
        "id": "zephyr",
        "name": "Zephyr Kazeo",
        "title": "Whisper of the Wind",
        "element": "Wind",
        "rarity": "R",
        "role": "Attacker",
        "lore": "Fast as a gust, he strikes before enemies can blink.",
        "base_stats": {"hp": 780, "atk": 118, "def": 54, "spd": 120, "chakra": 100},
        "jutsus": [
            {"id": "zephyr_basic", "name": "Gale Slash", "type": "attack", "power": 100, "chakra_cost": 0, "chakra_gain": 25, "element": "Wind", "description": "A cutting gust. Builds chakra."},
            {"id": "zephyr_wind", "name": "Vacuum Blade", "type": "attack", "power": 180, "chakra_cost": 40, "chakra_gain": 0, "element": "Wind", "description": "A compressed air blade that pierces defenses."},
            {"id": "zephyr_aoe", "name": "Tempest Sweep", "type": "aoe", "power": 125, "chakra_cost": 70, "chakra_gain": 0, "element": "Wind", "description": "A sweeping storm hitting all foes."},
        ],
    },
    {
        "id": "boulder",
        "name": "Boulder Ganseki",
        "title": "The Standing Wall",
        "element": "Earth",
        "rarity": "R",
        "role": "Tank",
        "lore": "Immovable and loyal, he shields his comrades with stone.",
        "base_stats": {"hp": 1100, "atk": 90, "def": 110, "spd": 60, "chakra": 100},
        "jutsus": [
            {"id": "boulder_basic", "name": "Rock Smash", "type": "attack", "power": 95, "chakra_cost": 0, "chakra_gain": 25, "element": "Earth", "description": "A heavy stone fist. Builds chakra."},
            {"id": "boulder_earth", "name": "Stone Hammer", "type": "attack", "power": 165, "chakra_cost": 45, "chakra_gain": 0, "element": "Earth", "description": "Drops a colossal rock onto a foe."},
            {"id": "boulder_guard", "name": "Earth Bulwark", "type": "shield", "power": 0, "chakra_cost": 50, "chakra_gain": 0, "element": "Earth", "description": "Raises a wall granting an ally a damage shield."},
        ],
    },
    {
        "id": "spark",
        "name": "Spark Denko",
        "title": "Static Trickster",
        "element": "Lightning",
        "rarity": "R",
        "role": "Attacker",
        "lore": "Crackling with mischief and a thousand volts.",
        "base_stats": {"hp": 800, "atk": 122, "def": 58, "spd": 110, "chakra": 100},
        "jutsus": [
            {"id": "spark_basic", "name": "Shock Jab", "type": "attack", "power": 100, "chakra_cost": 0, "chakra_gain": 25, "element": "Lightning", "description": "An electric jab. Builds chakra."},
            {"id": "spark_lightning", "name": "Bolt Lance", "type": "attack", "power": 178, "chakra_cost": 40, "chakra_gain": 0, "element": "Lightning", "description": "A spear of lightning that rarely misses."},
            {"id": "spark_aoe", "name": "Chain Lightning", "type": "aoe", "power": 120, "chakra_cost": 70, "chakra_gain": 0, "element": "Lightning", "description": "Lightning arcs between all enemies."},
        ],
    },
    {
        "id": "ember",
        "name": "Ember Kazama",
        "title": "Phoenix Dancer",
        "element": "Fire",
        "rarity": "SR",
        "role": "Attacker",
        "lore": "Her graceful katas leave trails of living flame.",
        "base_stats": {"hp": 980, "atk": 150, "def": 72, "spd": 108, "chakra": 110},
        "jutsus": [
            {"id": "ember_basic", "name": "Cinder Cut", "type": "attack", "power": 105, "chakra_cost": 0, "chakra_gain": 28, "element": "Fire", "description": "A flaming slash. Builds chakra."},
            {"id": "ember_fire", "name": "Phoenix Talon", "type": "attack", "power": 205, "chakra_cost": 45, "chakra_gain": 0, "element": "Fire", "description": "A diving fire claw scorching one enemy."},
            {"id": "ember_aoe", "name": "Inferno Bloom", "type": "aoe", "power": 150, "chakra_cost": 75, "chakra_gain": 0, "element": "Fire", "description": "Blossoms of fire engulf the battlefield."},
        ],
    },
    {
        "id": "frost",
        "name": "Frost Yukihana",
        "title": "Snowfall Medic",
        "element": "Water",
        "rarity": "SR",
        "role": "Support",
        "lore": "A gentle healer whose ice mends as easily as it freezes.",
        "base_stats": {"hp": 940, "atk": 110, "def": 80, "spd": 96, "chakra": 120},
        "jutsus": [
            {"id": "frost_basic", "name": "Icicle Dart", "type": "attack", "power": 95, "chakra_cost": 0, "chakra_gain": 30, "element": "Water", "description": "A shard of ice. Builds chakra."},
            {"id": "frost_heal", "name": "Blizzard Mercy", "type": "heal", "power": 240, "chakra_cost": 55, "chakra_gain": 0, "element": "Water", "description": "Restores a large amount of an ally's HP."},
            {"id": "frost_aoe", "name": "Frozen Veil", "type": "aoe", "power": 135, "chakra_cost": 70, "chakra_gain": 0, "element": "Water", "description": "A freezing wave damages all enemies."},
        ],
    },
    {
        "id": "terra",
        "name": "Terra Iwakage",
        "title": "Mountain's Oath",
        "element": "Earth",
        "rarity": "SR",
        "role": "Tank",
        "lore": "Stoic guardian who has never once stepped back from a fight.",
        "base_stats": {"hp": 1320, "atk": 105, "def": 135, "spd": 66, "chakra": 110},
        "jutsus": [
            {"id": "terra_basic", "name": "Granite Fist", "type": "attack", "power": 95, "chakra_cost": 0, "chakra_gain": 28, "element": "Earth", "description": "A crushing punch. Builds chakra."},
            {"id": "terra_earth", "name": "Tectonic Crush", "type": "attack", "power": 195, "chakra_cost": 50, "chakra_gain": 0, "element": "Earth", "description": "Splits the ground beneath one enemy."},
            {"id": "terra_guard", "name": "Iron Mountain", "type": "shield", "power": 0, "chakra_cost": 55, "chakra_gain": 0, "element": "Earth", "description": "Grants a powerful shield to an ally."},
        ],
    },
    {
        "id": "gale",
        "name": "Gale Fujikaze",
        "title": "Storm Herald",
        "element": "Wind",
        "rarity": "SSR",
        "role": "Attacker",
        "lore": "Commands hurricanes with a flick of the wrist.",
        "base_stats": {"hp": 1040, "atk": 185, "def": 78, "spd": 132, "chakra": 120},
        "jutsus": [
            {"id": "gale_basic", "name": "Slicing Wind", "type": "attack", "power": 110, "chakra_cost": 0, "chakra_gain": 30, "element": "Wind", "description": "A keen gust. Builds chakra."},
            {"id": "gale_wind", "name": "Hurricane Fang", "type": "attack", "power": 235, "chakra_cost": 50, "chakra_gain": 0, "element": "Wind", "description": "A devastating cyclone tears one enemy apart."},
            {"id": "gale_aoe", "name": "Sky Render", "type": "aoe", "power": 170, "chakra_cost": 80, "chakra_gain": 0, "element": "Wind", "description": "A storm front shreds every enemy."},
        ],
    },
    {
        "id": "raijin",
        "name": "Raijin Voltcleaver",
        "title": "Thunder God's Heir",
        "element": "Lightning",
        "rarity": "SSR",
        "role": "Attacker",
        "lore": "Said to move at the speed of thunder itself.",
        "base_stats": {"hp": 1010, "atk": 192, "def": 76, "spd": 140, "chakra": 120},
        "jutsus": [
            {"id": "raijin_basic", "name": "Volt Slash", "type": "attack", "power": 110, "chakra_cost": 0, "chakra_gain": 30, "element": "Lightning", "description": "A charged slash. Builds chakra."},
            {"id": "raijin_lightning", "name": "Thunderclap Edge", "type": "attack", "power": 240, "chakra_cost": 50, "chakra_gain": 0, "element": "Lightning", "description": "A blinding bolt strike to one enemy."},
            {"id": "raijin_aoe", "name": "Lightning Judgment", "type": "aoe", "power": 165, "chakra_cost": 80, "chakra_gain": 0, "element": "Lightning", "description": "Calls down bolts upon all foes."},
        ],
    },
    {
        "id": "shade",
        "name": "Shade Kurogane",
        "title": "The Hollow Blade",
        "element": "Dark",
        "rarity": "UR",
        "role": "Assassin",
        "lore": "A nameless shinobi who walks between shadows and silence.",
        "base_stats": {"hp": 1120, "atk": 220, "def": 88, "spd": 150, "chakra": 130},
        "jutsus": [
            {"id": "shade_basic", "name": "Shadow Cut", "type": "attack", "power": 115, "chakra_cost": 0, "chakra_gain": 32, "element": "Dark", "description": "A silent strike from the dark. Builds chakra."},
            {"id": "shade_dark", "name": "Void Execution", "type": "attack", "power": 275, "chakra_cost": 55, "chakra_gain": 0, "element": "Dark", "description": "A merciless blow that ignores some defense."},
            {"id": "shade_aoe", "name": "Eclipse Storm", "type": "aoe", "power": 185, "chakra_cost": 85, "chakra_gain": 0, "element": "Dark", "description": "Darkness swallows every enemy."},
        ],
    },
    {
        "id": "lumina",
        "name": "Lumina Hikari",
        "title": "Dawn's Radiance",
        "element": "Light",
        "rarity": "UR",
        "role": "Support",
        "lore": "Where she walks, despair cannot follow.",
        "base_stats": {"hp": 1160, "atk": 165, "def": 96, "spd": 124, "chakra": 140},
        "jutsus": [
            {"id": "lumina_basic", "name": "Radiant Bolt", "type": "attack", "power": 110, "chakra_cost": 0, "chakra_gain": 32, "element": "Light", "description": "A beam of light. Builds chakra."},
            {"id": "lumina_heal", "name": "Sacred Dawn", "type": "heal", "power": 320, "chakra_cost": 60, "chakra_gain": 0, "element": "Light", "description": "Bathes an ally in restorative light."},
            {"id": "lumina_aoe", "name": "Judgment Ray", "type": "aoe", "power": 200, "chakra_cost": 90, "chakra_gain": 0, "element": "Light", "description": "A pillar of light scorches all enemies."},
        ],
    },
]

CATALOG_BY_ID = {n["id"]: n for n in NINJA_CATALOG}

STARTER_NINJAS = ["blaze", "ripple", "zephyr"]

# Weighted summon pool.
SUMMON_WEIGHTS = {"R": 60, "SR": 28, "SSR": 10, "UR": 2}
SUMMON_COST = 300

# ---------------------------------------------------------------------------
# Campaign stages
# ---------------------------------------------------------------------------
STAGES = [
    {"id": "s1", "chapter": 1, "name": "Bandits at the Gate", "region": "Leaf Outskirts",
     "enemies": [{"template_id": "blaze", "level": 1}, {"template_id": "boulder", "level": 1}],
     "rewards": {"ryo": 150, "exp": 40}, "first_clear": {"ryo": 200, "ninja": None}},
    {"id": "s2", "chapter": 1, "name": "The Stolen Scroll", "region": "Leaf Outskirts",
     "enemies": [{"template_id": "ripple", "level": 2}, {"template_id": "spark", "level": 2}],
     "rewards": {"ryo": 170, "exp": 50}, "first_clear": {"ryo": 250, "ninja": None}},
    {"id": "s3", "chapter": 1, "name": "Forest Ambush", "region": "Misty Woods",
     "enemies": [{"template_id": "zephyr", "level": 3}, {"template_id": "boulder", "level": 3}, {"template_id": "spark", "level": 2}],
     "rewards": {"ryo": 200, "exp": 65}, "first_clear": {"ryo": 300, "ninja": "ember"}},
    {"id": "s4", "chapter": 2, "name": "River of Blades", "region": "Misty Woods",
     "enemies": [{"template_id": "ripple", "level": 5}, {"template_id": "frost", "level": 4}],
     "rewards": {"ryo": 230, "exp": 80}, "first_clear": {"ryo": 350, "ninja": None}},
    {"id": "s5", "chapter": 2, "name": "The Rogue Medic", "region": "Misty Woods",
     "enemies": [{"template_id": "frost", "level": 6}, {"template_id": "ripple", "level": 5}, {"template_id": "ember", "level": 5}],
     "rewards": {"ryo": 260, "exp": 95}, "first_clear": {"ryo": 400, "ninja": "frost"}},
    {"id": "s6", "chapter": 2, "name": "Stone Sentinels", "region": "Rocky Pass",
     "enemies": [{"template_id": "terra", "level": 7}, {"template_id": "boulder", "level": 7}],
     "rewards": {"ryo": 300, "exp": 115}, "first_clear": {"ryo": 450, "ninja": None}},
    {"id": "s7", "chapter": 3, "name": "Thunder on the Ridge", "region": "Rocky Pass",
     "enemies": [{"template_id": "spark", "level": 9}, {"template_id": "raijin", "level": 8}],
     "rewards": {"ryo": 340, "exp": 135}, "first_clear": {"ryo": 500, "ninja": "terra"}},
    {"id": "s8", "chapter": 3, "name": "Eye of the Storm", "region": "Howling Cliffs",
     "enemies": [{"template_id": "gale", "level": 10}, {"template_id": "zephyr", "level": 9}, {"template_id": "spark", "level": 9}],
     "rewards": {"ryo": 380, "exp": 160}, "first_clear": {"ryo": 600, "ninja": None}},
    {"id": "s9", "chapter": 3, "name": "The Storm Herald", "region": "Howling Cliffs",
     "enemies": [{"template_id": "gale", "level": 13}, {"template_id": "raijin", "level": 12}],
     "rewards": {"ryo": 430, "exp": 185}, "first_clear": {"ryo": 700, "ninja": "gale"}},
    {"id": "s10", "chapter": 4, "name": "Shadows Gather", "region": "Forsaken Shrine",
     "enemies": [{"template_id": "shade", "level": 14}, {"template_id": "raijin", "level": 13}, {"template_id": "ember", "level": 13}],
     "rewards": {"ryo": 500, "exp": 220}, "first_clear": {"ryo": 800, "ninja": None}},
    {"id": "s11", "chapter": 4, "name": "Light Against Dark", "region": "Forsaken Shrine",
     "enemies": [{"template_id": "lumina", "level": 16}, {"template_id": "shade", "level": 15}],
     "rewards": {"ryo": 600, "exp": 260}, "first_clear": {"ryo": 900, "ninja": "lumina"}},
    {"id": "s12", "chapter": 4, "name": "The Hollow Blade", "region": "Forsaken Shrine",
     "enemies": [{"template_id": "shade", "level": 18}, {"template_id": "lumina", "level": 17}, {"template_id": "gale", "level": 16}],
     "rewards": {"ryo": 800, "exp": 320}, "first_clear": {"ryo": 1500, "ninja": "shade"}},
]

STAGES_BY_ID = {s["id"]: s for s in STAGES}


# ---------------------------------------------------------------------------
# Combat / progression helpers
# ---------------------------------------------------------------------------
def compute_stats(template_id: str, level: int) -> dict:
    t = CATALOG_BY_ID[template_id]
    g = 1 + 0.12 * (level - 1)
    b = t["base_stats"]
    return {
        "hp": round(b["hp"] * g),
        "atk": round(b["atk"] * g),
        "def": round(b["def"] * (1 + 0.10 * (level - 1))),
        "spd": round(b["spd"] * (1 + 0.03 * (level - 1))),
        "chakra": b["chakra"],
    }


def ninja_power(template_id: str, level: int) -> int:
    s = compute_stats(template_id, level)
    return round(s["hp"] * 0.4 + s["atk"] * 2.2 + s["def"] * 1.6 + s["spd"] * 1.2 + s["chakra"] * 1.0)


def exp_to_next(level: int) -> int:
    return 80 + (level - 1) * 60


def levelup_cost(level: int) -> int:
    return level * 120
