import { BattleCharacter, BattleLog, SkillEffect } from "@/types/battle";

// Calculate total team power with active skill effects
const calculateTeamPower = (
  team: BattleCharacter[],
  teamBoosts: SkillEffect[],
  enemyDebuffs: SkillEffect[]
): number => {
  const basePower = team.reduce((sum, char) => sum + char.power, 0);
  
  // Apply team boosts
  let powerMultiplier = 1.0;
  teamBoosts.forEach(boost => {
    powerMultiplier += boost.percentage / 100;
  });
  
  // Apply enemy debuffs
  enemyDebuffs.forEach(debuff => {
    powerMultiplier -= debuff.percentage / 100;
  });
  
  return Math.floor(basePower * powerMultiplier);
};

export const performPowerBasedBattle = (
  playerTeam: BattleCharacter[],
  enemyTeam: BattleCharacter[]
): { victory: boolean; logs: BattleLog[]; survivingHp: number } => {
  const logs: BattleLog[] = [];
  
  // Collect all skills from both teams
  const playerBoosts: SkillEffect[] = [];
  const playerDebuffs: SkillEffect[] = [];
  const enemyBoosts: SkillEffect[] = [];
  const enemyDebuffs: SkillEffect[] = [];
  
  // Player team skills
  playerTeam.forEach(char => {
    char.skills.forEach(skill => {
      if (skill.type === "team_boost") {
        playerBoosts.push(skill);
        logs.push({
          turn: 1,
          attacker: char.name,
          defender: "Player Team",
          damage: 0,
          action: `Power Boost +${skill.percentage}%`,
        });
      } else {
        playerDebuffs.push(skill);
        logs.push({
          turn: 1,
          attacker: char.name,
          defender: "Enemy Team",
          damage: 0,
          action: `Power Reduction -${skill.percentage}%`,
        });
      }
    });
  });
  
  // Enemy team skills
  enemyTeam.forEach(char => {
    char.skills.forEach(skill => {
      if (skill.type === "team_boost") {
        enemyBoosts.push(skill);
        logs.push({
          turn: 1,
          attacker: char.name,
          defender: "Enemy Team",
          damage: 0,
          action: `Power Boost +${skill.percentage}%`,
        });
      } else {
        enemyDebuffs.push(skill);
        logs.push({
          turn: 1,
          attacker: char.name,
          defender: "Player Team",
          damage: 0,
          action: `Power Reduction -${skill.percentage}%`,
        });
      }
    });
  });
  
  // Calculate final power for both teams
  const playerFinalPower = calculateTeamPower(playerTeam, playerBoosts, enemyDebuffs);
  const enemyFinalPower = calculateTeamPower(enemyTeam, enemyBoosts, playerDebuffs);
  
  logs.push({
    turn: 2,
    attacker: "Player Team",
    defender: "",
    damage: playerFinalPower,
    action: `Total Power: ${playerFinalPower}`,
  });
  
  logs.push({
    turn: 2,
    attacker: "Enemy Team",
    defender: "",
    damage: enemyFinalPower,
    action: `Total Power: ${enemyFinalPower}`,
  });
  
  const victory = playerFinalPower > enemyFinalPower;
  const powerDifference = Math.abs(playerFinalPower - enemyFinalPower);
  
  logs.push({
    turn: 3,
    attacker: victory ? "Player Team" : "Enemy Team",
    defender: victory ? "Enemy Team" : "Player Team",
    damage: powerDifference,
    action: victory ? "VICTORY!" : "DEFEAT",
  });
  
  // Surviving HP is proportional to power advantage
  const survivingHp = victory ? Math.floor(playerFinalPower * 0.7) : 0;
  
  return {
    victory,
    logs,
    survivingHp,
  };
};
