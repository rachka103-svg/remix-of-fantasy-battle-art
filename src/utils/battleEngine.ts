import { BattleCharacter, BattleLog } from "@/types/battle";
import { Character } from "@/types/character";

export const convertToBattleCharacter = (character: Character): BattleCharacter => {
  // Calculate total power from all stats
  const basePower = character.power || 100;
  const equipmentBonus = 
    (character.equipment.weapon?.stats.attack || 0) +
    (character.equipment.armor?.stats.defense || 0);
  
  return {
    id: character.id,
    name: character.name,
    power: basePower + equipmentBonus,
    skills: character.skills.map((skill, index) => ({
      type: index % 2 === 0 ? "team_boost" : "enemy_debuff",
      percentage: 5 + index * 5, // 5%, 10%, 15%, 20% based on skill slot
      duration: 3,
    })),
  };
};

// Removed old battle system - now using power-based battles

export const generateEnemyTeam = (
  stage: number,
  count: number,
  difficultyMultiplier: number = 1
): BattleCharacter[] => {
  const basePower = 100 + stage * 50;
  
  return Array.from({ length: count }, (_, i) => ({
    id: `enemy_${stage}_${i}`,
    name: `Enemy ${i + 1}`,
    power: Math.floor(basePower * difficultyMultiplier * (0.9 + Math.random() * 0.2)),
    skills: [
      { type: "team_boost", percentage: 5, duration: 3 },
      { type: "enemy_debuff", percentage: 5, duration: 3 },
    ],
  }));
};

export const generateBoss = (
  stage: number,
  name: string = "Boss"
): BattleCharacter => {
  const basePower = (100 + stage * 50) * 5; // 5x multiplier for bosses
  
  return {
    id: `boss_${stage}`,
    name: name,
    power: Math.floor(basePower),
    skills: [
      { type: "team_boost", percentage: 15, duration: 3 },
      { type: "enemy_debuff", percentage: 15, duration: 3 },
      { type: "team_boost", percentage: 10, duration: 3 },
    ],
  };
};
