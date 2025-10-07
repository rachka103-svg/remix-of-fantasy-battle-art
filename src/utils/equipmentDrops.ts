import { allEquipment, EquipmentDrop } from "@/data/equipment";
import { Equipment } from "@/types/character";

export type BattleMode = "campaign" | "boss" | "tower" | "idle";

/**
 * Calculate equipment drops based on stage and battle mode
 */
export const calculateEquipmentDrops = (
  stage: number,
  mode: BattleMode
): Equipment[] => {
  const drops: Equipment[] = [];
  
  // Filter equipment available for this stage and mode
  const availableEquipment = allEquipment.filter(
    (eq) =>
      eq.minStage <= stage &&
      (!eq.maxStage || eq.maxStage >= stage) &&
      eq.sources.includes(mode)
  );

  // Roll for each eligible equipment
  for (const equipment of availableEquipment) {
    const roll = Math.random() * 100;
    if (roll < equipment.dropChance) {
      // Extract only Equipment properties (remove drop-specific fields)
      const { dropChance, minStage, maxStage, sources, ...equipmentData } = equipment;
      drops.push(equipmentData as Equipment);
    }
  }

  return drops;
};

/**
 * Get guaranteed boss drop (always drops at least one epic/legendary)
 */
export const getBossGuaranteedDrop = (stage: number): Equipment => {
  const bossEquipment = allEquipment.filter(
    (eq) =>
      eq.sources.includes("boss") &&
      eq.minStage <= stage &&
      (eq.rarity === "Epic" || eq.rarity === "Legendary")
  );

  if (bossEquipment.length === 0) {
    // Fallback to any epic equipment
    const epicEquipment = allEquipment.filter((eq) => eq.rarity === "Epic");
    const selected = epicEquipment[Math.floor(Math.random() * epicEquipment.length)];
    const { dropChance, minStage, maxStage, sources, ...equipmentData } = selected;
    return equipmentData as Equipment;
  }

  const selected = bossEquipment[Math.floor(Math.random() * bossEquipment.length)];
  const { dropChance, minStage, maxStage, sources, ...equipmentData } = selected;
  return equipmentData as Equipment;
};

/**
 * Format equipment drops for display
 */
export const formatEquipmentDrops = (equipment: Equipment[]): string => {
  if (equipment.length === 0) return "";
  
  return equipment.map(eq => `${eq.name} (${eq.rarity})`).join(", ");
};