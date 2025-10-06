import { Skill, Role, Rarity } from "@/types/character";

export const skillsByRole: Record<Role, Skill[]> = {
  Tank: [
    { id: "tank_1", name: "Iron Wall", description: "Increases defense by 50% for 3 turns", cooldown: 4, effect: "def_boost" },
    { id: "tank_2", name: "Taunt", description: "Forces enemies to attack this hero", cooldown: 3, effect: "taunt" },
    { id: "tank_3", name: "Shield Bash", description: "Deals damage and stuns target", cooldown: 5, damage: 150, effect: "stun" },
  ],
  Warrior: [
    { id: "war_1", name: "Berserker Rage", description: "Massive attack boost for 2 turns", cooldown: 5, damage: 250 },
    { id: "war_2", name: "Cleave", description: "Attacks all enemies", cooldown: 4, damage: 180 },
    { id: "war_3", name: "Battle Cry", description: "Boosts team attack by 30%", cooldown: 6, effect: "atk_boost" },
  ],
  Mage: [
    { id: "mag_1", name: "Fireball", description: "Explosive fire damage to one enemy", cooldown: 3, damage: 300 },
    { id: "mag_2", name: "Ice Storm", description: "Freezes all enemies, reducing speed", cooldown: 5, damage: 200, effect: "slow" },
    { id: "mag_3", name: "Arcane Shield", description: "Creates magic barrier for all allies", cooldown: 4, effect: "shield" },
  ],
  Archer: [
    { id: "arc_1", name: "Precise Shot", description: "High crit chance single target attack", cooldown: 3, damage: 220 },
    { id: "arc_2", name: "Arrow Rain", description: "Attacks random enemies 5 times", cooldown: 5, damage: 100 },
    { id: "arc_3", name: "Poison Arrow", description: "Inflicts poison damage over time", cooldown: 4, damage: 150, effect: "poison" },
  ],
  Assassin: [
    { id: "ass_1", name: "Backstab", description: "Massive damage with guaranteed crit", cooldown: 4, damage: 350 },
    { id: "ass_2", name: "Shadow Step", description: "Becomes untargetable for 1 turn", cooldown: 5, effect: "evade" },
    { id: "ass_3", name: "Lethal Strike", description: "Instant kill on low HP enemies", cooldown: 7, damage: 400 },
  ],
  Support: [
    { id: "sup_1", name: "Heal", description: "Restores HP to lowest HP ally", cooldown: 3, healing: 250 },
    { id: "sup_2", name: "Mass Heal", description: "Heals entire team", cooldown: 5, healing: 150 },
    { id: "sup_3", name: "Divine Blessing", description: "Grants immunity and heal over time", cooldown: 6, healing: 100, effect: "immunity" },
  ],
};

export const getSkillsForRole = (role: Role, rarity: Rarity): Skill[] => {
  const baseSkills = skillsByRole[role] || [];
  
  // Number of skills based on rarity
  const skillCount = {
    Common: 1,
    Rare: 2,
    Epic: 3,
    Legendary: 4,
  }[rarity];

  return baseSkills.slice(0, skillCount);
};

// Unique abilities for legendary characters
export const uniqueAbilities: { [key: string]: Skill } = {
  "joan-of-arc": {
    id: "divine-guidance",
    name: "Divine Guidance",
    description: "Massively boosts all allies' attack and defense for 3 turns",
    cooldown: 5,
    effect: "Team ATK +50%, DEF +50%",
  },
  "cleopatra": {
    id: "pharaohs-charm",
    name: "Pharaoh's Charm",
    description: "Mesmerizes enemies, reducing their accuracy and damage",
    cooldown: 4,
    effect: "All enemies -40% ACC, -30% DMG",
  },
  "wu-zetian": {
    id: "empress-authority",
    name: "Empress Authority",
    description: "Commands the battlefield, stunning all enemies",
    cooldown: 6,
    damage: 300,
    effect: "Stun all enemies for 1 turn",
  },
  "mulan": {
    id: "warrior-spirit",
    name: "Warrior's Spirit",
    description: "Unleashes a devastating multi-hit combo",
    cooldown: 4,
    damage: 250,
    effect: "Hits 5 times with increasing damage",
  },
  "marie-curie": {
    id: "radiation-burst",
    name: "Radiation Burst",
    description: "Deals massive damage and applies poison",
    cooldown: 5,
    damage: 280,
    effect: "Poison: 50 DMG per turn for 3 turns",
  },
};
