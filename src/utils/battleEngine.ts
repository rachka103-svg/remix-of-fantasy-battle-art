import { BattleCharacter, BattleLog } from "@/types/battle";
import { Character } from "@/types/character";

export const convertToBattleCharacter = (character: Character, position: number = 0): BattleCharacter => ({
  id: character.id,
  name: character.name,
  role: character.role,
  hp: character.stats.hp,
  maxHp: character.stats.hp,
  attack: character.stats.attack + (character.equipment.weapon?.stats.attack || 0),
  defense: character.stats.defense + (character.equipment.armor?.stats.defense || 0),
  speed: character.stats.speed + (character.equipment.armor?.stats.speed || 0),
  critRate: character.stats.critRate + (character.equipment.weapon?.stats.critRate || 0),
  skillCooldowns: character.skills.map(() => 0),
  buffs: [],
  position,
});

export const calculateDamage = (
  attacker: BattleCharacter,
  defender: BattleCharacter,
  skillMultiplier: number = 1
): { damage: number; critical: boolean } => {
  const baseDamage = Math.max(1, attacker.attack - defender.defense * 0.5);
  const isCritical = Math.random() * 100 < attacker.critRate;
  const critMultiplier = isCritical ? 2 : 1;
  const damage = Math.floor(baseDamage * skillMultiplier * critMultiplier * (0.9 + Math.random() * 0.2));
  
  return { damage, critical: isCritical };
};

export const performAutoBattle = (
  playerTeam: BattleCharacter[],
  enemyTeam: BattleCharacter[]
): { victory: boolean; logs: BattleLog[]; survivingHp: number } => {
  const logs: BattleLog[] = [];
  let turn = 1;
  
  // Sort by speed for turn order
  const allCombatants = [
    ...playerTeam.map(c => ({ ...c, isPlayer: true })),
    ...enemyTeam.map(c => ({ ...c, isPlayer: false }))
  ].sort((a, b) => b.speed - a.speed);
  
  const maxTurns = 50; // Prevent infinite loops
  
  while (turn <= maxTurns) {
    const alivePlayer = allCombatants.filter(c => c.isPlayer && c.hp > 0);
    const aliveEnemy = allCombatants.filter(c => !c.isPlayer && c.hp > 0);
    
    if (alivePlayer.length === 0 || aliveEnemy.length === 0) break;
    
    for (const attacker of allCombatants) {
      if (attacker.hp <= 0) continue;
      
      const targets = attacker.isPlayer ? aliveEnemy : alivePlayer;
      if (targets.length === 0) break;
      
      // Reduce skill cooldowns
      attacker.skillCooldowns = attacker.skillCooldowns.map(cd => Math.max(0, cd - 1));
      
      // Check if any skill is available (cooldown = 0)
      const availableSkillIndex = attacker.skillCooldowns.findIndex(cd => cd === 0);
      
      if (availableSkillIndex !== -1 && Math.random() > 0.3) {
        // Use skill (70% chance when available)
        const skillMultipliers = [2.0, 2.5, 3.0, 3.5]; // Based on skill power
        const skillCooldowns = [3, 4, 5, 6];
        const skillNames = ["Strike", "Power Attack", "Ultimate Strike", "Devastating Blow"];
        
        const multiplier = skillMultipliers[availableSkillIndex] || 2.0;
        const target = targets[Math.floor(Math.random() * targets.length)];
        
        const { damage, critical } = calculateDamage(attacker, target, multiplier);
        target.hp = Math.max(0, target.hp - damage);
        
        // Reset cooldown
        attacker.skillCooldowns[availableSkillIndex] = skillCooldowns[availableSkillIndex] || 3;
        
        logs.push({
          turn,
          attacker: attacker.name,
          defender: target.name,
          damage,
          action: `Skill: ${skillNames[availableSkillIndex]}`,
          critical,
        });
        
        if (target.hp <= 0) {
          logs.push({
            turn,
            attacker: target.name,
            defender: "",
            damage: 0,
            action: "Defeated",
          });
        }
      } else {
        // Basic attack
        const target = targets[Math.floor(Math.random() * targets.length)];
        const { damage, critical } = calculateDamage(attacker, target);
        target.hp = Math.max(0, target.hp - damage);
        
        logs.push({
          turn,
          attacker: attacker.name,
          defender: target.name,
          damage,
          action: "Attack",
          critical,
        });
        
        if (target.hp <= 0) {
          logs.push({
            turn,
            attacker: target.name,
            defender: "",
            damage: 0,
            action: "Defeated",
          });
        }
      }
    }
    
    turn++;
  }
  
  const playerAlive = allCombatants.filter(c => c.isPlayer && c.hp > 0);
  const totalSurvivingHp = playerAlive.reduce((sum, c) => sum + c.hp, 0);
  
  return {
    victory: playerAlive.length > 0,
    logs,
    survivingHp: totalSurvivingHp,
  };
};

export const generateEnemyTeam = (
  stage: number,
  count: number,
  difficultyMultiplier: number = 1
): BattleCharacter[] => {
  const baseHp = 500 + stage * 100;
  const baseAttack = 50 + stage * 10;
  const baseDefense = 40 + stage * 8;
  const baseSpeed = 60 + stage * 5;
  
  return Array.from({ length: count }, (_, i) => ({
    id: `enemy_${stage}_${i}`,
    name: `Enemy ${i + 1}`,
    role: "Warrior",
    hp: Math.floor(baseHp * difficultyMultiplier),
    maxHp: Math.floor(baseHp * difficultyMultiplier),
    attack: Math.floor(baseAttack * difficultyMultiplier),
    defense: Math.floor(baseDefense * difficultyMultiplier),
    speed: Math.floor(baseSpeed * difficultyMultiplier),
    critRate: 10,
    skillCooldowns: [0, 4, 5, 6],
    buffs: [],
    position: i < 3 ? i : i, // First 3 in front, rest in back
  }));
};

export const generateBoss = (
  stage: number,
  name: string = "Boss"
): BattleCharacter => {
  const bossMultiplier = 5;
  const baseHp = (500 + stage * 100) * bossMultiplier;
  const baseAttack = (50 + stage * 10) * bossMultiplier;
  const baseDefense = (40 + stage * 8) * bossMultiplier;
  const baseSpeed = 60 + stage * 5;
  
  return {
    id: `boss_${stage}`,
    name: name,
    role: "Warrior",
    hp: Math.floor(baseHp),
    maxHp: Math.floor(baseHp),
    attack: Math.floor(baseAttack),
    defense: Math.floor(baseDefense),
    speed: Math.floor(baseSpeed),
    critRate: 20,
    skillCooldowns: [0, 3, 4, 5],
    buffs: [],
    position: 1, // Center front position
  };
};
