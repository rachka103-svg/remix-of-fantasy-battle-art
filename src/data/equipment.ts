import { Equipment, Rarity } from "@/types/character";

export interface EquipmentDrop extends Equipment {
  dropChance: number; // 0-100
  minStage: number;
  maxStage?: number;
  sources: ("campaign" | "boss" | "tower" | "idle")[];
}

export const weaponsList: EquipmentDrop[] = [
  // Legendary Weapons - Drop from late game content
  { id: "w_leg_1", name: "Excalibur", type: "Weapon", rarity: "Legendary", stats: { power: 500, attack: 200, critRate: 25 }, dropChance: 1, minStage: 80, sources: ["boss"] },
  { id: "w_leg_2", name: "Mjolnir", type: "Weapon", rarity: "Legendary", stats: { power: 480, attack: 220, speed: 15 }, dropChance: 1, minStage: 90, sources: ["boss"] },
  { id: "w_leg_3", name: "Gram", type: "Weapon", rarity: "Legendary", stats: { power: 490, attack: 210, critRate: 20 }, dropChance: 1, minStage: 100, sources: ["boss"] },
  
  // Epic Weapons - Mid to late game
  { id: "w_epic_1", name: "Dragon Slayer", type: "Weapon", rarity: "Epic", stats: { power: 350, attack: 150 }, dropChance: 5, minStage: 40, maxStage: 80, sources: ["campaign", "boss"] },
  { id: "w_epic_2", name: "Moonlight Blade", type: "Weapon", rarity: "Epic", stats: { power: 340, attack: 145, speed: 10 }, dropChance: 5, minStage: 50, maxStage: 90, sources: ["campaign", "tower"] },
  { id: "w_epic_3", name: "Phoenix Bow", type: "Weapon", rarity: "Epic", stats: { power: 330, attack: 140, critRate: 15 }, dropChance: 5, minStage: 60, maxStage: 100, sources: ["boss", "tower"] },
  
  // Rare Weapons - Mid game
  { id: "w_rare_1", name: "Steel Sword", type: "Weapon", rarity: "Rare", stats: { power: 200, attack: 80 }, dropChance: 15, minStage: 15, maxStage: 50, sources: ["campaign", "idle"] },
  { id: "w_rare_2", name: "Silver Bow", type: "Weapon", rarity: "Rare", stats: { power: 190, attack: 75, speed: 5 }, dropChance: 15, minStage: 20, maxStage: 60, sources: ["campaign", "idle"] },
  { id: "w_rare_3", name: "Battle Axe", type: "Weapon", rarity: "Rare", stats: { power: 210, attack: 85 }, dropChance: 15, minStage: 25, maxStage: 70, sources: ["campaign", "tower"] },
  
  // Common Weapons - Early game
  { id: "w_com_1", name: "Iron Sword", type: "Weapon", rarity: "Common", stats: { power: 100, attack: 40 }, dropChance: 40, minStage: 1, maxStage: 30, sources: ["campaign", "idle"] },
  { id: "w_com_2", name: "Wooden Bow", type: "Weapon", rarity: "Common", stats: { power: 90, attack: 35 }, dropChance: 40, minStage: 1, maxStage: 25, sources: ["campaign", "idle"] },
  { id: "w_com_3", name: "Bronze Dagger", type: "Weapon", rarity: "Common", stats: { power: 95, attack: 38 }, dropChance: 40, minStage: 1, maxStage: 35, sources: ["campaign", "idle"] },
];

export const armorList: EquipmentDrop[] = [
  // Legendary Armor
  { id: "a_leg_1", name: "Divine Plate", type: "Armor", rarity: "Legendary", stats: { power: 400, hp: 1000, defense: 150 }, dropChance: 1, minStage: 80, sources: ["boss"] },
  { id: "a_leg_2", name: "Celestial Robes", type: "Armor", rarity: "Legendary", stats: { power: 380, hp: 900, defense: 140, speed: 20 }, dropChance: 1, minStage: 90, sources: ["boss"] },
  
  // Epic Armor
  { id: "a_epic_1", name: "Dragon Scale", type: "Armor", rarity: "Epic", stats: { power: 280, hp: 650, defense: 100 }, dropChance: 5, minStage: 40, maxStage: 80, sources: ["campaign", "boss"] },
  { id: "a_epic_2", name: "Mithril Chain", type: "Armor", rarity: "Epic", stats: { power: 270, hp: 600, defense: 95, speed: 10 }, dropChance: 5, minStage: 50, maxStage: 90, sources: ["tower"] },
  
  // Rare Armor
  { id: "a_rare_1", name: "Steel Plate", type: "Armor", rarity: "Rare", stats: { power: 160, hp: 400, defense: 60 }, dropChance: 15, minStage: 15, maxStage: 50, sources: ["campaign", "idle"] },
  { id: "a_rare_2", name: "Leather Armor", type: "Armor", rarity: "Rare", stats: { power: 150, hp: 350, defense: 50, speed: 8 }, dropChance: 15, minStage: 20, maxStage: 60, sources: ["campaign", "idle"] },
  
  // Common Armor
  { id: "a_com_1", name: "Iron Armor", type: "Armor", rarity: "Common", stats: { power: 80, hp: 200, defense: 30 }, dropChance: 40, minStage: 1, maxStage: 30, sources: ["campaign", "idle"] },
  { id: "a_com_2", name: "Cloth Robes", type: "Armor", rarity: "Common", stats: { power: 70, hp: 150, defense: 20 }, dropChance: 40, minStage: 1, maxStage: 25, sources: ["campaign", "idle"] },
];

export const accessoryList: EquipmentDrop[] = [
  // Legendary Accessories
  { id: "acc_leg_1", name: "Crown of Kings", type: "Accessory", rarity: "Legendary", stats: { power: 300, hp: 500, attack: 100, speed: 30 }, dropChance: 1, minStage: 100, sources: ["boss"] },
  { id: "acc_leg_2", name: "Phoenix Feather", type: "Accessory", rarity: "Legendary", stats: { power: 320, attack: 120, critRate: 30 }, dropChance: 1, minStage: 95, sources: ["boss"] },
  
  // Epic Accessories
  { id: "acc_epic_1", name: "Dragon's Eye", type: "Accessory", rarity: "Epic", stats: { power: 220, attack: 80, critRate: 20 }, dropChance: 5, minStage: 50, maxStage: 90, sources: ["boss", "tower"] },
  { id: "acc_epic_2", name: "Guardian Amulet", type: "Accessory", rarity: "Epic", stats: { power: 200, hp: 300, defense: 50 }, dropChance: 5, minStage: 45, maxStage: 85, sources: ["campaign", "tower"] },
  
  // Rare Accessories
  { id: "acc_rare_1", name: "Ruby Ring", type: "Accessory", rarity: "Rare", stats: { power: 120, attack: 50 }, dropChance: 15, minStage: 20, maxStage: 60, sources: ["campaign", "idle"] },
  { id: "acc_rare_2", name: "Emerald Pendant", type: "Accessory", rarity: "Rare", stats: { power: 110, hp: 200 }, dropChance: 15, minStage: 25, maxStage: 65, sources: ["campaign", "idle"] },
  
  // Common Accessories
  { id: "acc_com_1", name: "Silver Ring", type: "Accessory", rarity: "Common", stats: { power: 50, attack: 20 }, dropChance: 40, minStage: 1, maxStage: 35, sources: ["campaign", "idle"] },
  { id: "acc_com_2", name: "Bronze Necklace", type: "Accessory", rarity: "Common", stats: { power: 45, hp: 100 }, dropChance: 40, minStage: 1, maxStage: 30, sources: ["campaign", "idle"] },
];

export const allEquipment: EquipmentDrop[] = [...weaponsList, ...armorList, ...accessoryList];
