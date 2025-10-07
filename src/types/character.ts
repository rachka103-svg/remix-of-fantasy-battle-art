export type Rarity = "Common" | "Rare" | "Epic" | "Legendary";
export type Role = "Tank" | "Warrior" | "Mage" | "Archer" | "Assassin" | "Support";
export type Element = "Fire" | "Water" | "Earth" | "Wind" | "Light" | "Dark";

export interface Skill {
  id: string;
  name: string;
  description: string;
  cooldown: number;
  damage?: number;
  healing?: number;
  effect?: string;
}

export interface Equipment {
  id: string;
  name: string;
  type: "Weapon" | "Armor" | "Accessory";
  rarity: Rarity;
  stats: {
    power?: number;
    hp?: number;
    attack?: number;
    defense?: number;
    speed?: number;
    critRate?: number;
  };
}

export interface Character {
  id: string;
  instanceId?: string; // Unique instance ID for duplicates
  name: string;
  rarity: Rarity;
  class: string;
  role: Role;
  element: Element;
  power: number;
  image: string;
  level: number;
  maxLevel: number;
  stars: number; // Evolution stars (1-10)
  experience: number;
  skills: Skill[];
  uniqueAbility?: Skill;
  equipment: {
    weapon?: Equipment;
    armor?: Equipment;
    accessory?: Equipment;
  };
  stats: {
    hp: number;
    attack: number;
    defense: number;
    speed: number;
    critRate: number;
  };
  personality: string;
  affection: number;
}
