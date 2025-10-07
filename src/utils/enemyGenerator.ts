import { Character } from "@/types/character";

// Enemy name pools for variety
const enemyPrefixes = [
  "Dark", "Shadow", "Ancient", "Corrupted", "Void", "Crimson", "Cursed",
  "Fallen", "Twisted", "Infernal", "Spectral", "Undead", "Demonic"
];

const enemyTypes = [
  "Warrior", "Mage", "Assassin", "Beast", "Knight", "Sorcerer", "Dragon",
  "Golem", "Spirit", "Demon", "Wraith", "Bandit", "Cultist", "Guardian"
];

const enemySuffixes = [
  "of Despair", "of Chaos", "the Ruthless", "the Merciless", "the Cruel",
  "the Destroyer", "the Bloodthirsty", "the Vicious", "the Savage", "the Malevolent"
];

// Monster image placeholders (using battle backgrounds and character images)
const monsterImages = [
  "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1589254065878-42c9da997008?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1551269901-5c5e14c25df7?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1614732414444-096e5f1122d5?w=400&h=400&fit=crop",
];

/**
 * Generate random enemy name
 */
const generateEnemyName = (stage: number, isBoss: boolean = false): string => {
  const prefix = enemyPrefixes[Math.floor(Math.random() * enemyPrefixes.length)];
  const type = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
  
  if (isBoss) {
    const suffix = enemySuffixes[Math.floor(Math.random() * enemySuffixes.length)];
    return `${prefix} ${type} ${suffix}`;
  }
  
  return `${prefix} ${type}`;
};

/**
 * Calculate power scaling based on stage and mode
 */
const calculateEnemyPower = (stage: number, mode: "campaign" | "boss" | "tower" | "trial", isBoss: boolean = false): number => {
  let basePower = 100;
  let scaling = 1.0;
  
  switch (mode) {
    case "campaign":
      basePower = 80 + (stage * 45);
      scaling = isBoss ? 3.5 : 1.0;
      break;
    case "boss":
      basePower = 100 + (stage * 60);
      scaling = 4.0;
      break;
    case "tower":
      basePower = 90 + (stage * 50);
      scaling = 1.2;
      break;
    case "trial":
      basePower = 120 + (stage * 70);
      scaling = 1.5;
      break;
  }
  
  return Math.floor(basePower * scaling * (0.95 + Math.random() * 0.1));
};

/**
 * Determine enemy rarity based on stage and whether it's a boss
 */
const determineEnemyRarity = (stage: number, isBoss: boolean): "Common" | "Rare" | "Epic" | "Legendary" => {
  if (isBoss) {
    if (stage >= 50) return "Legendary";
    if (stage >= 30) return "Epic";
    return "Rare";
  }
  
  if (stage >= 40 && Math.random() < 0.15) return "Legendary";
  if (stage >= 25 && Math.random() < 0.25) return "Epic";
  if (stage >= 10 && Math.random() < 0.35) return "Rare";
  return "Common";
};

/**
 * Generate role based on rarity and randomness
 */
const generateEnemyRole = (): "Tank" | "Warrior" | "Mage" | "Support" => {
  const rand = Math.random();
  if (rand < 0.35) return "Warrior";
  if (rand < 0.6) return "Tank";
  if (rand < 0.8) return "Mage";
  return "Support";
};

/**
 * Generate a single random enemy
 */
export const generateRandomEnemy = (
  stage: number,
  mode: "campaign" | "boss" | "tower" | "trial" = "campaign",
  isBoss: boolean = false
): Character => {
  const rarity = determineEnemyRarity(stage, isBoss);
  const power = calculateEnemyPower(stage, mode, isBoss);
  const name = generateEnemyName(stage, isBoss);
  const role = generateEnemyRole();
  
  // Select image based on rarity
  let imageIndex = 0;
  if (rarity === "Legendary") imageIndex = 4;
  else if (rarity === "Epic") imageIndex = 3;
  else if (rarity === "Rare") imageIndex = 2;
  else imageIndex = Math.floor(Math.random() * 2);
  
  return {
    id: `enemy_${mode}_${stage}_${Date.now()}_${Math.random()}`,
    name,
    class: isBoss ? "Boss" : "Enemy",
    rarity,
    role,
    element: ["Fire", "Water", "Earth", "Wind", "Light", "Dark"][Math.floor(Math.random() * 6)] as any,
    image: monsterImages[imageIndex],
    power,
    stars: Math.min(Math.floor(stage / 10) + 1, 5),
    level: Math.max(1, Math.floor(stage / 2)),
    maxLevel: 100,
    experience: 0,
    skills: [],
    equipment: {
      weapon: undefined,
      armor: undefined,
      accessory: undefined,
    },
    stats: {
      hp: 500 + (stage * 100),
      attack: 80 + (stage * 15),
      defense: 60 + (stage * 10),
      speed: 50 + (stage * 5),
      critRate: 10 + Math.min(stage, 30),
    },
    personality: isBoss ? "Ruthless and powerful" : "Aggressive enemy",
    affection: 0,
  };
};

/**
 * Generate a team of random enemies for a stage
 */
export const generateEnemyTeam = (
  stage: number,
  count: number,
  mode: "campaign" | "boss" | "tower" | "trial" = "campaign"
): Character[] => {
  const enemies: Character[] = [];
  
  for (let i = 0; i < count; i++) {
    enemies.push(generateRandomEnemy(stage, mode, false));
  }
  
  return enemies;
};

/**
 * Generate a boss enemy
 */
export const generateBossEnemy = (
  stage: number,
  mode: "campaign" | "boss" | "tower" | "trial" = "campaign"
): Character => {
  return generateRandomEnemy(stage, mode, true);
};
