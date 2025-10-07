import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Character } from "@/types/character";
import { Swords, Shield, Heart, Zap, Skull } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CombatLog } from "@/components/CombatLog";

interface TurnBasedBattleProps {
  playerCharacter: Character;
  enemyCharacter: Character;
  onVictory: () => void;
  onDefeat: () => void;
}

interface Combatant {
  character: Character;
  currentHP: number;
  maxHP: number;
  isStunned: boolean;
}

interface CombatAction {
  actor: string;
  action: string;
  damage?: number;
  healing?: number;
  isCritical?: boolean;
}

export const TurnBasedBattle = ({ playerCharacter, enemyCharacter, onVictory, onDefeat }: TurnBasedBattleProps) => {
  const [player, setPlayer] = useState<Combatant>({
    character: playerCharacter,
    currentHP: playerCharacter.stats.hp,
    maxHP: playerCharacter.stats.hp,
    isStunned: false,
  });

  const [enemy, setEnemy] = useState<Combatant>({
    character: enemyCharacter,
    currentHP: enemyCharacter.stats.hp,
    maxHP: enemyCharacter.stats.hp,
    isStunned: false,
  });

  const [turn, setTurn] = useState<"player" | "enemy">("player");
  const [combatActions, setCombatActions] = useState<CombatAction[]>([
    { actor: "System", action: "Battle begins!" }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [animatingAttack, setAnimatingAttack] = useState<"player" | "enemy" | null>(null);
  const [battleEnded, setBattleEnded] = useState(false);

  const calculateDamage = (attacker: Combatant, defender: Combatant): number => {
    const baseDamage = attacker.character.stats.attack;
    const defense = defender.character.stats.defense;
    const critRoll = Math.random() * 100;
    const isCrit = critRoll < attacker.character.stats.critRate;
    
    let damage = Math.max(1, baseDamage - defense * 0.5);
    if (isCrit) {
      damage *= 2;
    }
    
    return Math.floor(damage);
  };

  const addCombatAction = (action: CombatAction) => {
    setCombatActions(prev => [...prev, action]);
  };

  const playerAttack = () => {
    if (isProcessing || turn !== "player" || player.isStunned || battleEnded) return;
    
    setIsProcessing(true);
    setAnimatingAttack("player");
    
    setTimeout(() => {
      const damage = calculateDamage(player, enemy);
      const isCrit = Math.random() * 100 < player.character.stats.critRate;
      
      const newEnemyHP = Math.max(0, enemy.currentHP - damage);
      setEnemy(prev => ({
        ...prev,
        currentHP: newEnemyHP,
      }));
      
      addCombatAction({
        actor: player.character.name,
        action: "attacks",
        damage,
        isCritical: isCrit
      });
      
      setAnimatingAttack(null);
      
      setTimeout(() => {
        setTurn("enemy");
        setIsProcessing(false);
      }, 500);
    }, 600);
  };

  const playerDefend = () => {
    if (isProcessing || turn !== "player" || battleEnded) return;
    
    setIsProcessing(true);
    
    const healAmount = Math.floor(player.maxHP * 0.2);
    setPlayer(prev => ({
      ...prev,
      currentHP: Math.min(prev.maxHP, prev.currentHP + healAmount),
    }));
    
    addCombatAction({
      actor: player.character.name,
      action: "takes a defensive stance",
      healing: healAmount
    });
    
    setTimeout(() => {
      setTurn("enemy");
      setIsProcessing(false);
    }, 800);
  };

  const playerSkill = () => {
    if (isProcessing || turn !== "player" || battleEnded) return;
    
    const skill = player.character.skills[0];
    if (!skill) return playerAttack();
    
    setIsProcessing(true);
    setAnimatingAttack("player");
    
    setTimeout(() => {
      const baseDamage = calculateDamage(player, enemy);
      const skillMultiplier = skill.damage ? 1.5 : 1;
      const damage = Math.floor(baseDamage * skillMultiplier);
      
      const newEnemyHP = Math.max(0, enemy.currentHP - damage);
      setEnemy(prev => ({
        ...prev,
        currentHP: newEnemyHP,
      }));
      
      addCombatAction({
        actor: player.character.name,
        action: `uses ${skill.name}`,
        damage,
        isCritical: false
      });
      
      setAnimatingAttack(null);
      
      setTimeout(() => {
        setTurn("enemy");
        setIsProcessing(false);
      }, 500);
    }, 600);
  };

  // Enemy AI turn
  useEffect(() => {
    if (turn === "enemy" && !isProcessing && enemy.currentHP > 0 && player.currentHP > 0 && !battleEnded) {
      setIsProcessing(true);
      setAnimatingAttack("enemy");
      
      setTimeout(() => {
        const action = Math.random();
        
        if (action < 0.7) {
          // Attack
          const damage = calculateDamage(enemy, player);
          const isCrit = Math.random() * 100 < enemy.character.stats.critRate;
          
          const newPlayerHP = Math.max(0, player.currentHP - damage);
          setPlayer(prev => ({
            ...prev,
            currentHP: newPlayerHP,
          }));
          
          addCombatAction({
            actor: enemy.character.name,
            action: "attacks",
            damage,
            isCritical: isCrit
          });
        } else {
          // Skill
          const skill = enemy.character.skills[0];
          const baseDamage = calculateDamage(enemy, player);
          const damage = skill?.damage ? Math.floor(baseDamage * 1.3) : baseDamage;
          
          const newPlayerHP = Math.max(0, player.currentHP - damage);
          setPlayer(prev => ({
            ...prev,
            currentHP: newPlayerHP,
          }));
          
          addCombatAction({
            actor: enemy.character.name,
            action: `uses ${skill?.name || "special attack"}`,
            damage,
            isCritical: false
          });
        }
        
        setAnimatingAttack(null);
        
        setTimeout(() => {
          setTurn("player");
          setIsProcessing(false);
        }, 500);
      }, 1000);
    }
  }, [turn, isProcessing, enemy.currentHP, player.currentHP, battleEnded]);

  // Check win conditions after each turn
  useEffect(() => {
    if (battleEnded) return;
    
    if (enemy.currentHP <= 0 && !battleEnded) {
      setBattleEnded(true);
      setIsProcessing(true);
      
      addCombatAction({
        actor: player.character.name,
        action: "is victorious!"
      });
      
      setTimeout(() => {
        onVictory();
      }, 2000);
    } else if (player.currentHP <= 0 && !battleEnded) {
      setBattleEnded(true);
      setIsProcessing(true);
      
      addCombatAction({
        actor: enemy.character.name,
        action: "is victorious!"
      });
      
      setTimeout(() => {
        onDefeat();
      }, 2000);
    }
  }, [enemy.currentHP, player.currentHP, battleEnded, onVictory, onDefeat, player.character.name, enemy.character.name]);

  return (
    <div className="space-y-6">
      {/* Battle Arena */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Player */}
        <Card className={`p-4 ${animatingAttack === "player" ? "animate-pulse border-primary" : ""} ${turn === "player" && player.currentHP > 0 && enemy.currentHP > 0 ? "ring-2 ring-primary" : ""}`}>
          <div className="flex flex-col items-center gap-3">
            <Badge variant={turn === "player" ? "default" : "outline"}>
              {turn === "player" ? "Your Turn" : "Waiting"}
            </Badge>
            <div className="relative">
              <img
                src={player.character.image}
                alt={player.character.name}
                className="w-24 h-24 rounded-full object-cover border-4 border-primary"
              />
              {animatingAttack === "player" && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Swords className="w-12 h-12 text-primary animate-bounce" />
                </div>
              )}
            </div>
            <h3 className="font-bold text-lg">{player.character.name}</h3>
            <div className="w-full space-y-2">
              <div className="flex justify-between text-sm">
                <span className="flex items-center gap-1">
                  <Heart className="w-4 h-4 text-red-500" />
                  HP
                </span>
                <span className="font-bold">{player.currentHP}/{player.maxHP}</span>
              </div>
              <Progress value={(player.currentHP / player.maxHP) * 100} className="h-3" />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs w-full">
              <div className="flex items-center gap-1">
                <Swords className="w-3 h-3" />
                {player.character.stats.attack}
              </div>
              <div className="flex items-center gap-1">
                <Shield className="w-3 h-3" />
                {player.character.stats.defense}
              </div>
              <div className="flex items-center gap-1">
                <Zap className="w-3 h-3" />
                {player.character.stats.speed}
              </div>
              <div className="flex items-center gap-1">
                ⚡ {player.character.stats.critRate}%
              </div>
            </div>
          </div>
        </Card>

        {/* Enemy */}
        <Card className={`p-4 ${animatingAttack === "enemy" ? "animate-pulse border-destructive" : ""} ${turn === "enemy" && enemy.currentHP > 0 && player.currentHP > 0 ? "ring-2 ring-destructive" : ""}`}>
          <div className="flex flex-col items-center gap-3">
            <Badge variant={turn === "enemy" ? "destructive" : "outline"}>
              {turn === "enemy" ? "Enemy Turn" : "Waiting"}
            </Badge>
            <div className="relative">
              <img
                src={enemy.character.image}
                alt={enemy.character.name}
                className="w-24 h-24 rounded-full object-cover border-4 border-destructive"
              />
              {animatingAttack === "enemy" && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Skull className="w-12 h-12 text-destructive animate-bounce" />
                </div>
              )}
            </div>
            <h3 className="font-bold text-lg">{enemy.character.name}</h3>
            <div className="w-full space-y-2">
              <div className="flex justify-between text-sm">
                <span className="flex items-center gap-1">
                  <Heart className="w-4 h-4 text-red-500" />
                  HP
                </span>
                <span className="font-bold">{enemy.currentHP}/{enemy.maxHP}</span>
              </div>
              <Progress value={(enemy.currentHP / enemy.maxHP) * 100} className="h-3" />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs w-full">
              <div className="flex items-center gap-1">
                <Swords className="w-3 h-3" />
                {enemy.character.stats.attack}
              </div>
              <div className="flex items-center gap-1">
                <Shield className="w-3 h-3" />
                {enemy.character.stats.defense}
              </div>
              <div className="flex items-center gap-1">
                <Zap className="w-3 h-3" />
                {enemy.character.stats.speed}
              </div>
              <div className="flex items-center gap-1">
                ⚡ {enemy.character.stats.critRate}%
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Combat Log */}
      <CombatLog actions={combatActions} isPlaying={!battleEnded} />

      {/* Action Buttons */}
      {!battleEnded && player.currentHP > 0 && enemy.currentHP > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <Button
            onClick={playerAttack}
            disabled={turn !== "player" || isProcessing}
            variant="default"
            className="flex-col h-auto py-3"
          >
            <Swords className="w-5 h-5 mb-1" />
            <span className="text-xs">Attack</span>
          </Button>
          <Button
            onClick={playerDefend}
            disabled={turn !== "player" || isProcessing}
            variant="outline"
            className="flex-col h-auto py-3"
          >
            <Shield className="w-5 h-5 mb-1" />
            <span className="text-xs">Defend</span>
            <span className="text-xs opacity-60">+20% HP</span>
          </Button>
          <Button
            onClick={playerSkill}
            disabled={turn !== "player" || isProcessing}
            variant="secondary"
            className="flex-col h-auto py-3"
          >
            <Zap className="w-5 h-5 mb-1" />
            <span className="text-xs">Skill</span>
            <span className="text-xs opacity-60">
              {player.character.skills[0]?.name || "Special"}
            </span>
          </Button>
        </div>
      )}
    </div>
  );
};