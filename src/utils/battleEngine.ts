import { BattleLog } from "@/types/battle";
import { Character } from "@/types/character";

interface BattleCombatant {
  character: Character;
  currentHp: number;
  maxHp: number;
  skillCooldowns: number[];
  isStunned: boolean;
}

interface BattleResult {
  victory: boolean;
  logs: BattleLog[];
  survivingHp: number;
}

// Calculate damage with defense and crit
const calculateDamage = (attacker: Character, defender: Character): { damage: number; critical: boolean } => {
  const baseAttack = attacker.stats.attack + (attacker.equipment.weapon?.stats.attack || 0);
  const defense = defender.stats.defense + (defender.equipment.armor?.stats.defense || 0);
  
  const isCritical = Math.random() * 100 < (attacker.stats.critRate || 10);
  const critMultiplier = isCritical ? 2 : 1;
  
  const damage = Math.max(1, Math.floor((baseAttack - defense * 0.5) * critMultiplier * (0.9 + Math.random() * 0.2)));
  
  return { damage, critical: isCritical };
};

// Turn-based RPG combat engine
export const performTurnBasedBattle = (
  playerTeam: Character[],
  enemyTeam: Character[]
): BattleResult => {
  const logs: BattleLog[] = [];
  let turn = 0;
  const MAX_TURNS = 50;
  
  // Initialize combatants with HP
  const playerCombatants: BattleCombatant[] = playerTeam.map(char => ({
    character: char,
    currentHp: char.stats.hp,
    maxHp: char.stats.hp,
    skillCooldowns: char.skills.map(() => 0),
    isStunned: false,
  }));
  
  const enemyCombatants: BattleCombatant[] = enemyTeam.map(char => ({
    character: char,
    currentHp: char.stats.hp,
    maxHp: char.stats.hp,
    skillCooldowns: char.skills.map(() => 0),
    isStunned: false,
  }));
  
  // Battle loop
  while (turn < MAX_TURNS) {
    turn++;
    
    // Create turn order based on speed
    const allCombatants = [
      ...playerCombatants.map(c => ({ combatant: c, isPlayer: true })),
      ...enemyCombatants.map(c => ({ combatant: c, isPlayer: false })),
    ].sort((a, b) => b.combatant.character.stats.speed - a.combatant.character.stats.speed);
    
    // Process each combatant's turn
    for (const { combatant, isPlayer } of allCombatants) {
      // Skip if dead or stunned
      if (combatant.currentHp <= 0) continue;
      if (combatant.isStunned) {
        combatant.isStunned = false;
        logs.push({
          turn,
          attacker: combatant.character.name,
          defender: "",
          damage: 0,
          action: "is stunned and cannot act!",
        });
        continue;
      }
      
      const targets = isPlayer ? enemyCombatants : playerCombatants;
      const aliveTargets = targets.filter(t => t.currentHp > 0);
      
      if (aliveTargets.length === 0) break;
      
      // Reduce cooldowns
      combatant.skillCooldowns = combatant.skillCooldowns.map(cd => Math.max(0, cd - 1));
      
      // 30% chance to use skill if available
      const useSkill = Math.random() < 0.3;
      const availableSkills = combatant.character.skills.filter((_, idx) => combatant.skillCooldowns[idx] === 0);
      
      if (useSkill && availableSkills.length > 0) {
        const skill = availableSkills[Math.floor(Math.random() * availableSkills.length)];
        const skillIdx = combatant.character.skills.indexOf(skill);
        
        // Use skill
        if (skill.damage) {
          const target = aliveTargets[Math.floor(Math.random() * aliveTargets.length)];
          const skillDamage = Math.floor((skill.damage || 50) * (0.9 + Math.random() * 0.2));
          target.currentHp = Math.max(0, target.currentHp - skillDamage);
          
          logs.push({
            turn,
            attacker: combatant.character.name,
            defender: target.character.name,
            damage: skillDamage,
            action: `uses ${skill.name}!`,
            critical: false,
          });
        } else if (skill.healing) {
          const healAmount = Math.floor((skill.healing || 100) * (0.9 + Math.random() * 0.2));
          combatant.currentHp = Math.min(combatant.maxHp, combatant.currentHp + healAmount);
          
          logs.push({
            turn,
            attacker: combatant.character.name,
            defender: "",
            damage: healAmount,
            action: `heals with ${skill.name}!`,
          });
        }
        
        combatant.skillCooldowns[skillIdx] = skill.cooldown;
      } else {
        // Normal attack
        const target = aliveTargets[Math.floor(Math.random() * aliveTargets.length)];
        const { damage, critical } = calculateDamage(combatant.character, target.character);
        target.currentHp = Math.max(0, target.currentHp - damage);
        
        logs.push({
          turn,
          attacker: combatant.character.name,
          defender: target.character.name,
          damage,
          action: "attacks",
          critical,
        });
        
        if (target.currentHp === 0) {
          logs.push({
            turn,
            attacker: target.character.name,
            defender: "",
            damage: 0,
            action: "has been defeated!",
          });
        }
      }
    }
    
    // Check win conditions
    const playerAlive = playerCombatants.some(c => c.currentHp > 0);
    const enemyAlive = enemyCombatants.some(c => c.currentHp > 0);
    
    if (!playerAlive) {
      logs.push({
        turn,
        attacker: "Enemy Team",
        defender: "Player Team",
        damage: 0,
        action: "💀 DEFEAT - All heroes fallen!",
      });
      return { victory: false, logs, survivingHp: 0 };
    }
    
    if (!enemyAlive) {
      const totalSurvivingHp = playerCombatants.reduce((sum, c) => sum + c.currentHp, 0);
      logs.push({
        turn,
        attacker: "Player Team",
        defender: "Enemy Team",
        damage: 0,
        action: "⭐ VICTORY - All enemies defeated!",
      });
      return { victory: true, logs, survivingHp: totalSurvivingHp };
    }
  }
  
  // Timeout - compare remaining HP
  const playerHp = playerCombatants.reduce((sum, c) => sum + c.currentHp, 0);
  const enemyHp = enemyCombatants.reduce((sum, c) => sum + c.currentHp, 0);
  
  const victory = playerHp > enemyHp;
  logs.push({
    turn,
    attacker: victory ? "Player Team" : "Enemy Team",
    defender: "",
    damage: 0,
    action: victory ? "⭐ VICTORY by HP!" : "💀 DEFEAT by HP!",
  });
  
  return { victory, logs, survivingHp: victory ? playerHp : 0 };
};
