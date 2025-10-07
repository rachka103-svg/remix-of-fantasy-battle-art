import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Character } from "@/types/character";
import { Swords, Shield, Heart, Zap, Skull } from "lucide-react";
import { Badge } from "@/components/ui/badge";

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
  const [battleLog, setBattleLog] = useState<string[]>(["Battle begins!"]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [animatingAttack, setAnimatingAttack] = useState<"player" | "enemy" | null>(null);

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

  const addLog = (message: string) => {
    setBattleLog(prev => [...prev.slice(-4), message]);
  };

  const playerAttack = () => {
    if (isProcessing || turn !== "player" || player.isStunned) return;
    
    setIsProcessing(true);
    setAnimatingAttack("player");
    
    setTimeout(() => {
      const damage = calculateDamage(player, enemy);
      const isCrit = Math.random() * 100 < player.character.stats.critRate;
      
      setEnemy(prev => ({
        ...prev,
        currentHP: Math.max(0, prev.currentHP - damage),
      }));
      
      addLog(`${player.character.name} attacks! ${damage} damage${isCrit ? " (CRITICAL!)" : ""}`);
      setAnimatingAttack(null);
      
      setTimeout(() => {
        setTurn("enemy");
        setIsProcessing(false);
      }, 500);
    }, 600);
  };

  const playerDefend = () => {
    if (isProcessing || turn !== "player") return;
    
    setIsProcessing(true);
    addLog(`${player.character.name} takes a defensive stance!`);
    
    // Heal 20% HP
    setPlayer(prev => ({
      ...prev,
      currentHP: Math.min(prev.maxHP, prev.currentHP + Math.floor(prev.maxHP * 0.2)),
    }));
    
    setTimeout(() => {
      setTurn("enemy");
      setIsProcessing(false);
    }, 800);
  };

  const playerSkill = () => {
    if (isProcessing || turn !== "player") return;
    
    const skill = player.character.skills[0];
    if (!skill) return playerAttack();
    
    setIsProcessing(true);
    setAnimatingAttack("player");
    
    setTimeout(() => {
      const baseDamage = calculateDamage(player, enemy);
      const skillMultiplier = skill.damage ? 1.5 : 1;
      const damage = Math.floor(baseDamage * skillMultiplier);
      
      setEnemy(prev => ({
        ...prev,
        currentHP: Math.max(0, prev.currentHP - damage),
      }));
      
      addLog(`${player.character.name} uses ${skill.name}! ${damage} damage!`);
      setAnimatingAttack(null);
      
      setTimeout(() => {
        setTurn("enemy");
        setIsProcessing(false);
      }, 500);
    }, 600);
  };

  // Enemy AI turn
  useEffect(() => {
    if (turn === "enemy" && !isProcessing && enemy.currentHP > 0) {
      setIsProcessing(true);
      setAnimatingAttack("enemy");
      
      setTimeout(() => {
        const action = Math.random();
        
        if (action < 0.7) {
          // Attack
          const damage = calculateDamage(enemy, player);
          const isCrit = Math.random() * 100 < enemy.character.stats.critRate;
          
          setPlayer(prev => ({
            ...prev,
            currentHP: Math.max(0, prev.currentHP - damage),
          }));
          
          addLog(`${enemy.character.name} attacks! ${damage} damage${isCrit ? " (CRITICAL!)" : ""}`);
        } else {
          // Skill
          const skill = enemy.character.skills[0];
          const baseDamage = calculateDamage(enemy, player);
          const damage = skill?.damage ? Math.floor(baseDamage * 1.3) : baseDamage;
          
          setPlayer(prev => ({
            ...prev,
            currentHP: Math.max(0, prev.currentHP - damage),
          }));
          
          addLog(`${enemy.character.name} uses ${skill?.name || "special attack"}! ${damage} damage!`);
        }
        
        setAnimatingAttack(null);
        
        setTimeout(() => {
          setTurn("player");
          setIsProcessing(false);
        }, 500);
      }, 1000);
    }
  }, [turn, isProcessing, enemy.currentHP]);

  // Check win conditions
  useEffect(() => {
    if (enemy.currentHP <= 0) {
      setTimeout(() => {
        addLog(`${player.character.name} wins!`);
        setTimeout(onVictory, 1500);
      }, 500);
    } else if (player.currentHP <= 0) {
      setTimeout(() => {
        addLog(`${enemy.character.name} wins!`);
        setTimeout(onDefeat, 1500);
      }, 500);
    }
  }, [enemy.currentHP, player.currentHP]);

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

      {/* Battle Log */}
      <Card className="p-4 bg-secondary/50">
        <h4 className="font-bold mb-2 text-sm">Battle Log</h4>
        <div className="space-y-1 text-xs text-muted-foreground max-h-24 overflow-y-auto">
          {battleLog.map((log, idx) => (
            <div key={idx} className="animate-fadeIn">{log}</div>
          ))}
        </div>
      </Card>

      {/* Action Buttons */}
      {player.currentHP > 0 && enemy.currentHP > 0 && (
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