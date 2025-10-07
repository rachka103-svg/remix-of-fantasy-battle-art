import { Boss } from "@/types/battle";
import battleBg1 from "@/assets/battle-bg-1.jpg";
import battleBg2 from "@/assets/battle-bg-2.jpg";

const bossNames = [
  "Shadow Dragon", "Ancient Titan", "Void Empress", "Phoenix Queen", "Abyss Lord",
  "Storm Leviathan", "Frost Giant", "Inferno Demon", "Thunder King", "Chaos Beast",
  "Dark Sorcerer", "Blood Moon Wolf", "Crystal Guardian", "Eternal Serpent", "Nightmare Reaper",
  "Celestial Warden", "Plague Bringer", "Soul Eater", "Crimson Overlord", "Obsidian Golem",
  "Lightning Dragon", "Ice Witch", "Fire Elemental", "Earth Colossus", "Wind Sovereign",
  "Death Knight", "Vengeful Spirit", "Arcane Hydra", "Bone Dragon", "Shadow Assassin",
  "Mystic Phoenix", "Ancient Wyrm", "Corrupted Angel", "Demon Prince", "Elder Kraken",
  "Starfall Titan", "Moonlight Specter", "Solar Champion", "Void Walker", "Time Devourer",
  "Gravity Warden", "Plasma Beast", "Nebula Serpent", "Cosmic Horror", "Black Hole Entity",
  "Dimension Breaker", "Reality Shaper", "Quantum Ghost", "Paradox Demon", "Eternal Void",
  "Primordial Chaos", "Infinity Dragon", "Singularity Beast", "Temporal Assassin", "Astral Tyrant",
  "Galactic Destroyer", "Universe Eater", "Omega Titan", "Alpha Predator", "Supreme Overlord",
  "Ultimate Nightmare", "Final Boss", "Apex Hunter", "Dominant Force", "Prime Evil",
  "Grand Sorcerer", "Master of Shadows", "Lord of Flames", "Duke of Frost", "Baron of Thunder",
  "Count of Darkness", "King of Chaos", "Emperor of Void", "God of War", "Titan of Destruction",
  "Avatar of Death", "Herald of Doom", "Prophet of Ruin", "Messenger of Apocalypse", "Harbinger of End",
  "Ancient Evil", "Forgotten Terror", "Lost Legend", "Mythic Horror", "Legendary Nightmare",
  "Eternal Darkness", "Infinite Shadow", "Boundless Void", "Endless Chaos", "Limitless Despair",
  "Absolute Zero", "Perfect Storm", "Divine Punishment", "Sacred Vengeance", "Holy Wrath",
  "Demonic Fury", "Angelic Judgment", "Celestial Rage", "Infernal Hatred", "Abyssal Madness"
];

const skillSets = [
  ["Dark Breath", "Shadow Strike", "Wings of Terror"],
  ["Earth Shatter", "Titan's Roar", "Stone Armor"],
  ["Void Collapse", "Reality Tear", "Dimensional Rift"],
  ["Rebirth Flame", "Solar Flare", "Resurrection"],
  ["Abyssal Chains", "Dark Vortex", "Soul Drain"],
  ["Thunder Clap", "Lightning Storm", "Static Shield"],
  ["Frost Bite", "Ice Age", "Frozen Prison"],
  ["Inferno Blast", "Hellfire", "Burning Soul"],
  ["Wind Slash", "Tornado", "Air Barrier"],
  ["Death Touch", "Reaper's Scythe", "Soul Harvest"],
];

const materialTypes = [
  "Dragon Scale", "Shadow Essence", "Legendary Gem", "Titan's Heart", "Ancient Stone",
  "Void Crystal", "Empress Crown", "Phoenix Feather", "Eternal Flame", "Abyss Fragment",
  "Dark Matter", "Thunder Core", "Frost Shard", "Inferno Orb", "Wind Crystal",
  "Death Rune", "Soul Stone", "Chaos Gem", "Time Fragment", "Space Dust"
];

// Generate 100 bosses with scaled difficulty
export const worldBosses: Boss[] = Array.from({ length: 100 }, (_, index) => {
  const bossLevel = index + 1;
  const difficultyTier = Math.floor(index / 20); // Every 20 bosses increases tier
  
  // Power scaling: starts at 50k and increases exponentially
  const baseHP = 50000 * Math.pow(1.5, index / 10);
  const baseAttack = 400 * Math.pow(1.4, index / 10);
  const baseDefense = 250 * Math.pow(1.35, index / 10);
  
  // Reward scaling
  const baseGems = 500 * Math.pow(1.3, index / 15);
  const baseExp = 2000 * Math.pow(1.35, index / 15);
  
  // Determine difficulty based on tier
  let difficulty: "Normal" | "Hard" | "Nightmare";
  if (difficultyTier === 0) difficulty = "Normal";
  else if (difficultyTier < 3) difficulty = "Hard";
  else difficulty = "Nightmare";
  
  // Select random materials (more for higher levels)
  const numMaterials = Math.min(3 + Math.floor(index / 25), 6);
  const materials: { [key: string]: number } = {};
  
  for (let i = 0; i < numMaterials; i++) {
    const materialIndex = (index + i) % materialTypes.length;
    const amount = 1 + Math.floor(index / 20) + Math.floor(Math.random() * 3);
    materials[materialTypes[materialIndex]] = amount;
  }
  
  return {
    id: `boss_${bossLevel}`,
    name: `${bossNames[index % bossNames.length]} Lv.${bossLevel}`,
    image: index % 2 === 0 ? battleBg1 : battleBg2,
    hp: Math.floor(baseHP),
    attack: Math.floor(baseAttack),
    defense: Math.floor(baseDefense),
    skills: skillSets[index % skillSets.length],
    rewards: {
      gems: Math.floor(baseGems),
      exp: Math.floor(baseExp),
      materials,
    },
    difficulty,
  };
});
