import { BattleCharacter, BattleLog } from "@/types/battle";

// Calculate total team power with active skill effects
const calculateTeamPower = (team: BattleCharacter[]): number => {
  let totalPower = team.reduce((sum, char) => sum + char.power, 0);
  
  // Apply skill effects
  team.forEach(char => {
    char.skills.forEach(skill => {
      if (skill.type === "team_boost") {
        totalPower += Math.floor(totalPower * (skill.percentage / 100));
      }
    });
  });
  
  return Math.floor(totalPower);
};

const applyEnemyDebuffs = (power: number, enemyTeam: BattleCharacter[]): number => {
  let reducedPower = power;
  
  enemyTeam.forEach(char => {
    char.skills.forEach(skill => {
      if (skill.type === "enemy_debuff") {
        reducedPower -= Math.floor(reducedPower * (skill.percentage / 100));
      }
    });
  });
  
  return Math.floor(reducedPower);
};

export const performPowerBasedBattle = (
  playerTeam: BattleCharacter[],
  enemyTeam: BattleCharacter[]
): { victory: boolean; logs: BattleLog[]; survivingHp: number } => {
  const logs: BattleLog[] = [];
  
  // Calculate base power
  const playerBasePower = playerTeam.reduce((sum, char) => sum + char.power, 0);
  const enemyBasePower = enemyTeam.reduce((sum, char) => sum + char.power, 0);
  
  logs.push({
    turn: 1,
    attacker: "Player Team",
    defender: "",
    damage: playerBasePower,
    action: `Base Power: ${playerBasePower}`,
  });
  
  logs.push({
    turn: 1,
    attacker: "Enemy Team",
    defender: "",
    damage: enemyBasePower,
    action: `Base Power: ${enemyBasePower}`,
  });
  
  // Apply team boosts
  const playerFinalPower = calculateTeamPower(playerTeam);
  const enemyFinalPower = calculateTeamPower(enemyTeam);
  
  // Apply enemy debuffs
  const playerPowerAfterDebuffs = applyEnemyDebuffs(playerFinalPower, enemyTeam);
  const enemyPowerAfterDebuffs = applyEnemyDebuffs(enemyFinalPower, playerTeam);
  
  logs.push({
    turn: 2,
    attacker: "Player Team",
    defender: "",
    damage: playerPowerAfterDebuffs,
    action: `Final Power: ${playerPowerAfterDebuffs}`,
  });
  
  logs.push({
    turn: 2,
    attacker: "Enemy Team",
    defender: "",
    damage: enemyPowerAfterDebuffs,
    action: `Final Power: ${enemyPowerAfterDebuffs}`,
  });
  
  // Determine winner
  const victory = playerPowerAfterDebuffs > enemyPowerAfterDebuffs;
  const powerDifference = Math.abs(playerPowerAfterDebuffs - enemyPowerAfterDebuffs);
  
  logs.push({
    turn: 3,
    attacker: victory ? "Player Team" : "Enemy Team",
    defender: victory ? "Enemy Team" : "Player Team",
    damage: powerDifference,
    action: victory ? "⭐ VICTORY!" : "💀 DEFEAT",
  });
  
  // Surviving HP is proportional to power advantage
  const survivingHp = victory ? Math.floor(playerPowerAfterDebuffs * 0.7) : 0;
  
  return {
    victory,
    logs,
    survivingHp,
  };
};
