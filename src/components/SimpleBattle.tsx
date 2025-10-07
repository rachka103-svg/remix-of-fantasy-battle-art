import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Character } from "@/types/character";
import { Heart, Zap, Trophy, Skull } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface SimpleBattleProps {
  playerTeam: Character[];
  enemyTeam: Character[];
  onVictory: () => void;
  onDefeat: () => void;
  autoPlay?: boolean;
  onSkip?: () => void;
}

export const SimpleBattle = ({ playerTeam, enemyTeam, onVictory, onDefeat, autoPlay = true, onSkip }: SimpleBattleProps) => {
  const [playerHP, setPlayerHP] = useState(100);
  const [enemyHP, setEnemyHP] = useState(100);
  const [battleLog, setBattleLog] = useState<string[]>(["Battle begins!"]);
  const [isComplete, setIsComplete] = useState(false);

  const playerPower = playerTeam.reduce((sum, c) => sum + c.power, 0);
  const enemyPower = enemyTeam.reduce((sum, c) => sum + c.power, 0);

  useEffect(() => {
    if (autoPlay && !isComplete) {
      const interval = setInterval(() => {
        // Calculate damage based on power difference
        const playerDamage = Math.max(5, Math.floor((playerPower / enemyPower) * 10));
        const enemyDamage = Math.max(5, Math.floor((enemyPower / playerPower) * 10));

        setEnemyHP(prev => {
          const newHP = Math.max(0, prev - playerDamage);
          if (newHP === 0 && !isComplete) {
            setBattleLog(p => [...p, `💥 Your team deals ${playerDamage} damage!`, "🎉 VICTORY!"]);
            setIsComplete(true);
            setTimeout(() => onVictory(), 1000);
            return 0;
          }
          setBattleLog(p => [...p, `💥 Your team deals ${playerDamage} damage!`]);
          return newHP;
        });

        if (enemyHP > 0) {
          setPlayerHP(prev => {
            const newHP = Math.max(0, prev - enemyDamage);
            if (newHP === 0 && !isComplete) {
              setBattleLog(p => [...p, `💀 Enemy deals ${enemyDamage} damage!`, "💀 DEFEAT!"]);
              setIsComplete(true);
              setTimeout(() => onDefeat(), 1000);
              return 0;
            }
            setBattleLog(p => [...p, `💀 Enemy deals ${enemyDamage} damage!`]);
            return newHP;
          });
        }
      }, 800);

      return () => clearInterval(interval);
    }
  }, [autoPlay, isComplete, playerPower, enemyPower, enemyHP]);

  const handleSkip = () => {
    if (onSkip) {
      onSkip();
    } else {
      // Auto-resolve based on power if no skip handler provided
      if (playerPower > enemyPower) {
        onVictory();
      } else {
        onDefeat();
      }
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Skip Button */}
      {!isComplete && (
        <div className="flex justify-end">
          <Button
            variant="outline"
            onClick={handleSkip}
            className="text-sm"
          >
            Skip Battle
          </Button>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Player Side */}
        <Card className="p-6 bg-primary/5">
          <div className="text-center mb-4">
            <Badge variant="default" className="mb-2">Your Team</Badge>
            <div className="flex justify-center gap-2 mb-3">
              {playerTeam.slice(0, 5).map((char, i) => (
                <img
                  key={i}
                  src={char.image}
                  alt={char.name}
                  className="w-12 h-12 rounded-full border-2 border-primary"
                />
              ))}
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-1">
                <Heart className="w-4 h-4 text-red-500" />
                HP
              </span>
              <span className="font-bold">{playerHP}%</span>
            </div>
            <Progress value={playerHP} className="h-3 mb-2" />
            <div className="flex items-center justify-center gap-2 text-sm">
              <Zap className="w-4 h-4 text-amber-500" />
              <span className="font-bold">Power: {playerPower.toLocaleString()}</span>
            </div>
          </div>
        </Card>

        {/* Enemy Side */}
        <Card className="p-6 bg-destructive/5">
          <div className="text-center mb-4">
            <Badge variant="destructive" className="mb-2">Enemy Team</Badge>
            <div className="flex justify-center gap-2 mb-3">
              {enemyTeam.slice(0, 5).map((char, i) => (
                <img
                  key={i}
                  src={char.image}
                  alt={char.name}
                  className="w-12 h-12 rounded-full border-2 border-destructive"
                />
              ))}
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-1">
                <Heart className="w-4 h-4 text-red-500" />
                HP
              </span>
              <span className="font-bold">{enemyHP}%</span>
            </div>
            <Progress value={enemyHP} className="h-3 mb-2" />
            <div className="flex items-center justify-center gap-2 text-sm">
              <Zap className="w-4 h-4 text-amber-500" />
              <span className="font-bold">Power: {enemyPower.toLocaleString()}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Battle Log */}
      <Card className="p-4 max-h-40 overflow-y-auto">
        <div className="space-y-1">
          {battleLog.slice(-6).map((log, i) => (
            <div key={i} className="text-sm">{log}</div>
          ))}
        </div>
      </Card>

      {isComplete && (
        <div className="text-center">
          {playerHP > 0 ? (
            <div className="flex items-center justify-center gap-2 text-2xl font-bold text-green-500">
              <Trophy className="w-8 h-8" />
              VICTORY!
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 text-2xl font-bold text-red-500">
              <Skull className="w-8 h-8" />
              DEFEAT!
            </div>
          )}
        </div>
      )}
    </div>
  );
};
