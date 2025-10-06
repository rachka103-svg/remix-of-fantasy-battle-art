import { BattleCharacter, BattleLog, BuffEffect } from "@/types/battle";

// Apply buffs to character stats
const getEffectiveStats = (character: BattleCharacter) => {
  let attack = character.attack;
  let defense = character.defense;
  let speed = character.speed;
  let critRate = character.critRate;

  character.buffs.forEach(buff => {
    switch (buff.type) {
      case "attack":
        attack += buff.value;
        break;
      case "defense":
        defense += buff.value;
        break;
      case "speed":
        speed += buff.value;
        break;
      case "critRate":
        critRate += buff.value;
        break;
    }
  });

  return { attack, defense, speed, critRate };
};

// Update buff durations and remove expired buffs
const updateBuffs = (character: BattleCharacter) => {
  character.buffs = character.buffs
    .map(buff => ({ ...buff, duration: buff.duration - 1 }))
    .filter(buff => buff.duration > 0);
};

// Formation-based damage calculation
const getFormationBonus = (attacker: BattleCharacter, allies: BattleCharacter[]): number => {
  const isFrontRow = attacker.position < 3;
  const aliveAllies = allies.filter(a => a.hp > 0 && a.id !== attacker.id);
  
  let bonus = 1.0;
  
  // Front row gets bonus when adjacent allies are alive
  if (isFrontRow) {
    const adjacentPositions = [attacker.position - 1, attacker.position + 1].filter(p => p >= 0 && p < 3);
    const adjacentAlive = aliveAllies.filter(a => adjacentPositions.includes(a.position));
    bonus += adjacentAlive.length * 0.1; // +10% per adjacent ally
  } else {
    // Back row gets bonus from protecting front row
    const frontRowAlive = aliveAllies.filter(a => a.position < 3);
    if (frontRowAlive.length > 0) {
      bonus += 0.15; // +15% when front row protects
    }
  }
  
  return bonus;
};

// Skill effects based on role
const applySkillEffect = (
  attacker: BattleCharacter,
  allies: BattleCharacter[],
  skillIndex: number
): BuffEffect[] => {
  const buffs: BuffEffect[] = [];
  
  switch (attacker.role) {
    case "Tank":
      // Tanks buff team defense
      allies.forEach(ally => {
        if (ally.hp > 0) {
          ally.buffs.push({
            type: "defense",
            value: Math.floor(attacker.defense * 0.2),
            duration: 2,
          });
        }
      });
      break;
      
    case "Support":
      // Support buffs attack and speed
      allies.forEach(ally => {
        if (ally.hp > 0) {
          ally.buffs.push({
            type: "attack",
            value: Math.floor(attacker.attack * 0.15),
            duration: 2,
          });
          ally.buffs.push({
            type: "speed",
            value: 10,
            duration: 2,
          });
        }
      });
      break;
      
    case "Warrior":
      // Warriors self-buff attack
      attacker.buffs.push({
        type: "attack",
        value: Math.floor(attacker.attack * 0.3),
        duration: 2,
      });
      break;
      
    case "Mage":
      // Mages buff crit rate for team
      allies.forEach(ally => {
        if (ally.hp > 0) {
          ally.buffs.push({
            type: "critRate",
            value: 15,
            duration: 2,
          });
        }
      });
      break;
      
    case "Archer":
      // Archers self-buff crit and speed
      attacker.buffs.push({
        type: "critRate",
        value: 20,
        duration: 2,
      });
      attacker.buffs.push({
        type: "speed",
        value: 15,
        duration: 2,
      });
      break;
      
    case "Assassin":
      // Assassins massive self-buff attack and crit
      attacker.buffs.push({
        type: "attack",
        value: Math.floor(attacker.attack * 0.5),
        duration: 1,
      });
      attacker.buffs.push({
        type: "critRate",
        value: 30,
        duration: 1,
      });
      break;
  }
  
  return buffs;
};

export const performTurnBasedBattle = (
  playerTeam: BattleCharacter[],
  enemyTeam: BattleCharacter[]
): { victory: boolean; logs: BattleLog[]; survivingHp: number } => {
  const logs: BattleLog[] = [];
  let turn = 1;
  
  // Assign positions
  playerTeam.forEach((char, i) => char.position = i);
  enemyTeam.forEach((char, i) => char.position = i);
  
  const maxTurns = 50;
  
  while (turn <= maxTurns) {
    const alivePlayer = playerTeam.filter(c => c.hp > 0);
    const aliveEnemy = enemyTeam.filter(c => c.hp > 0);
    
    if (alivePlayer.length === 0 || aliveEnemy.length === 0) break;
    
    // Get all combatants and sort by effective speed
    const allCombatants = [
      ...alivePlayer.map(c => ({ char: c, isPlayer: true })),
      ...aliveEnemy.map(c => ({ char: c, isPlayer: false }))
    ].sort((a, b) => {
      const aSpeed = getEffectiveStats(a.char).speed;
      const bSpeed = getEffectiveStats(b.char).speed;
      return bSpeed - aSpeed;
    });
    
    for (const { char: attacker, isPlayer } of allCombatants) {
      if (attacker.hp <= 0) continue;
      
      const allies = isPlayer ? alivePlayer : aliveEnemy;
      const targets = isPlayer ? aliveEnemy : alivePlayer;
      
      if (targets.length === 0) break;
      
      // Update buffs at start of turn
      updateBuffs(attacker);
      
      // Reduce cooldowns
      attacker.skillCooldowns = attacker.skillCooldowns.map(cd => Math.max(0, cd - 1));
      
      const stats = getEffectiveStats(attacker);
      const formationBonus = getFormationBonus(attacker, allies);
      
      // Check for available skill
      const availableSkillIndex = attacker.skillCooldowns.findIndex(cd => cd === 0);
      
      if (availableSkillIndex !== -1) {
        // Auto-trigger skill
        const skillMultipliers = [2.0, 2.5, 3.0, 3.5];
        const skillCooldowns = [3, 4, 5, 6];
        const skillNames = ["Power Strike", "Mighty Blow", "Ultimate Skill", "Devastating Attack"];
        
        // Apply skill buff effects
        applySkillEffect(attacker, allies, availableSkillIndex);
        
        const multiplier = skillMultipliers[availableSkillIndex] || 2.0;
        
        // Target selection based on formation
        let target: BattleCharacter;
        if (attacker.position < 3) {
          // Front row targets front row preferentially
          const frontTargets = targets.filter(t => t.position < 3);
          target = frontTargets.length > 0 
            ? frontTargets[Math.floor(Math.random() * frontTargets.length)]
            : targets[Math.floor(Math.random() * targets.length)];
        } else {
          // Back row can target anyone
          target = targets[Math.floor(Math.random() * targets.length)];
        }
        
        const targetStats = getEffectiveStats(target);
        const baseDamage = Math.max(1, stats.attack - targetStats.defense * 0.5);
        const isCritical = Math.random() * 100 < stats.critRate;
        const critMultiplier = isCritical ? 2 : 1;
        const damage = Math.floor(baseDamage * multiplier * formationBonus * critMultiplier * (0.9 + Math.random() * 0.2));
        
        target.hp = Math.max(0, target.hp - damage);
        attacker.skillCooldowns[availableSkillIndex] = skillCooldowns[availableSkillIndex] || 3;
        
        logs.push({
          turn,
          attacker: attacker.name,
          defender: target.name,
          damage,
          action: `${skillNames[availableSkillIndex]} (Buff Applied!)`,
          critical: isCritical,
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
        let target: BattleCharacter;
        if (attacker.position < 3) {
          const frontTargets = targets.filter(t => t.position < 3);
          target = frontTargets.length > 0 
            ? frontTargets[Math.floor(Math.random() * frontTargets.length)]
            : targets[Math.floor(Math.random() * targets.length)];
        } else {
          target = targets[Math.floor(Math.random() * targets.length)];
        }
        
        const targetStats = getEffectiveStats(target);
        const baseDamage = Math.max(1, stats.attack - targetStats.defense * 0.5);
        const isCritical = Math.random() * 100 < stats.critRate;
        const critMultiplier = isCritical ? 2 : 1;
        const damage = Math.floor(baseDamage * formationBonus * critMultiplier * (0.9 + Math.random() * 0.2));
        
        target.hp = Math.max(0, target.hp - damage);
        
        logs.push({
          turn,
          attacker: attacker.name,
          defender: target.name,
          damage,
          action: "Attack",
          critical: isCritical,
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
  
  const playerAlive = playerTeam.filter(c => c.hp > 0);
  const totalSurvivingHp = playerAlive.reduce((sum, c) => sum + c.hp, 0);
  
  return {
    victory: playerAlive.length > 0,
    logs,
    survivingHp: totalSurvivingHp,
  };
};
