import { Boss } from "@/types/battle";
import battleBg1 from "@/assets/battle-bg-1.jpg";
import battleBg2 from "@/assets/battle-bg-2.jpg";

export const worldBosses: Boss[] = [
  {
    id: "boss_1",
    name: "Shadow Dragon",
    image: battleBg1,
    hp: 50000,
    attack: 400,
    defense: 250,
    skills: ["Dark Breath", "Shadow Strike", "Wings of Terror"],
    rewards: {
      gems: 500,
      exp: 2000,
      materials: {
        "Dragon Scale": 5,
        "Shadow Essence": 3,
        "Legendary Gem": 1,
      },
    },
    difficulty: "Normal",
  },
  {
    id: "boss_2",
    name: "Ancient Titan",
    image: battleBg2,
    hp: 80000,
    attack: 500,
    defense: 350,
    skills: ["Earth Shatter", "Titan's Roar", "Stone Armor"],
    rewards: {
      gems: 800,
      exp: 3500,
      materials: {
        "Titan's Heart": 3,
        "Ancient Stone": 5,
        "Legendary Gem": 2,
      },
    },
    difficulty: "Hard",
  },
  {
    id: "boss_3",
    name: "Void Empress",
    image: battleBg1,
    hp: 120000,
    attack: 650,
    defense: 450,
    skills: ["Void Collapse", "Reality Tear", "Dimensional Rift"],
    rewards: {
      gems: 1200,
      exp: 5000,
      materials: {
        "Void Crystal": 4,
        "Empress Crown": 1,
        "Legendary Gem": 3,
      },
    },
    difficulty: "Nightmare",
  },
  {
    id: "boss_4",
    name: "Phoenix Queen",
    image: battleBg2,
    hp: 100000,
    attack: 600,
    defense: 400,
    skills: ["Rebirth Flame", "Solar Flare", "Resurrection"],
    rewards: {
      gems: 1000,
      exp: 4000,
      materials: {
        "Phoenix Feather": 6,
        "Eternal Flame": 2,
        "Legendary Gem": 2,
      },
    },
    difficulty: "Hard",
  },
  {
    id: "boss_5",
    name: "Abyss Lord",
    image: battleBg1,
    hp: 150000,
    attack: 700,
    defense: 500,
    skills: ["Abyssal Chains", "Dark Vortex", "Soul Drain"],
    rewards: {
      gems: 1500,
      exp: 6000,
      materials: {
        "Abyss Fragment": 5,
        "Dark Matter": 3,
        "Legendary Gem": 4,
      },
    },
    difficulty: "Nightmare",
  },
];
