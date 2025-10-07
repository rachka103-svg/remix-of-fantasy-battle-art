import { useEffect, useState } from "react";
import { Character } from "@/types/character";
import { Card } from "@/components/ui/card";
import { Zap, Swords } from "lucide-react";
import { cn } from "@/lib/utils";

interface BattleScreenProps {
  playerTeam: Character[];
  enemyTeam: Character[];
  onAnimationComplete: () => void;
}

export const BattleScreen = ({ playerTeam, enemyTeam, onAnimationComplete }: BattleScreenProps) => {
  const [showPlayer, setShowPlayer] = useState(false);
  const [showEnemy, setShowEnemy] = useState(false);
  const [showVS, setShowVS] = useState(false);

  const playerPower = playerTeam.reduce((sum, char) => sum + char.power, 0);
  const enemyPower = enemyTeam.reduce((sum, char) => sum + char.power, 0);

  useEffect(() => {
    const timer1 = setTimeout(() => setShowPlayer(true), 300);
    const timer2 = setTimeout(() => setShowEnemy(true), 800);
    const timer3 = setTimeout(() => setShowVS(true), 1300);
    const timer4 = setTimeout(() => onAnimationComplete(), 2500);
    
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, [onAnimationComplete]);

  return (
    <div className="relative min-h-[600px] flex items-center justify-center p-6">
      <div className="w-full max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Player Team */}
          <div
            className={cn(
              "transform transition-all duration-1000 ease-out",
              showPlayer ? "translate-x-0 opacity-100" : "-translate-x-full opacity-0"
            )}
          >
            <Card className="p-6 bg-primary/10 border-primary/50">
              <div className="text-center mb-4">
                <p className="text-lg font-bold mb-2">Your Team</p>
                <div className="flex items-center justify-center gap-2">
                  <Zap className="w-8 h-8 text-amber-500" />
                  <p className="text-4xl font-bold">{playerPower}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {playerTeam.map((char, idx) => (
                  <Card
                    key={char.id}
                    className="p-3 bg-card/90 border-primary/30 transform transition-all"
                    style={{
                      animationDelay: `${idx * 100}ms`,
                      animation: showPlayer ? "slideInLeft 0.5s ease-out forwards" : "none",
                    }}
                  >
                    <div className="space-y-2">
                      <img
                        src={char.image}
                        alt={char.name}
                        className="w-full h-24 object-cover rounded"
                      />
                      <p className="font-bold text-xs truncate">{char.name}</p>
                      <div className="flex items-center gap-1">
                        <Zap className="w-3 h-3 text-amber-500" />
                        <span className="text-sm font-bold">{char.power}</span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>
          </div>

          {/* VS Indicator */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 hidden lg:block">
            <div
              className={cn(
                "transform transition-all duration-500",
                showVS ? "scale-100 rotate-0 opacity-100" : "scale-0 rotate-180 opacity-0"
              )}
            >
              <Card className="p-6 bg-gradient-to-br from-primary to-destructive">
                <Swords className="w-16 h-16 text-white" />
              </Card>
            </div>
          </div>

          {/* Enemy Team */}
          <div
            className={cn(
              "transform transition-all duration-1000 ease-out",
              showEnemy ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
            )}
          >
            <Card className="p-6 bg-destructive/10 border-destructive/50">
              <div className="text-center mb-4">
                <p className="text-lg font-bold mb-2">Enemy Team</p>
                <div className="flex items-center justify-center gap-2">
                  <Zap className="w-8 h-8 text-amber-500" />
                  <p className="text-4xl font-bold">{enemyPower}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {enemyTeam.map((char, idx) => (
                  <Card
                    key={char.id}
                    className="p-3 bg-card/90 border-destructive/30 transform transition-all"
                    style={{
                      animationDelay: `${idx * 100}ms`,
                      animation: showEnemy ? "slideInRight 0.5s ease-out forwards" : "none",
                    }}
                  >
                    <div className="space-y-2">
                      <img
                        src={char.image}
                        alt={char.name}
                        className="w-full h-24 object-cover rounded"
                      />
                      <p className="font-bold text-xs truncate">{char.name}</p>
                      <div className="flex items-center gap-1">
                        <Zap className="w-3 h-3 text-amber-500" />
                        <span className="text-sm font-bold">{char.power}</span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slideInLeft {
          from {
            transform: translateX(-20px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        @keyframes slideInRight {
          from {
            transform: translateX(20px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};
