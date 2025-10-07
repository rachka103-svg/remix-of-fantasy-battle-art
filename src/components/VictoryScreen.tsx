import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, Gem, Sparkles, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface VictoryScreenProps {
  rewards: {
    gems: number;
    exp: number;
    materials?: Record<string, number>;
  };
  isBoss?: boolean;
  onContinue: () => void;
}

export const VictoryScreen = ({ rewards, isBoss, onContinue }: VictoryScreenProps) => {
  const [showTrophy, setShowTrophy] = useState(false);
  const [showRewards, setShowRewards] = useState(false);

  useEffect(() => {
    const timer1 = setTimeout(() => setShowTrophy(true), 200);
    const timer2 = setTimeout(() => setShowRewards(true), 800);
    
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 flex items-center justify-center p-6">
      <Card className="max-w-2xl w-full p-8 bg-gradient-to-br from-amber-500/20 to-primary/20 border-amber-500/50">
        {/* Trophy Animation */}
        <div className="text-center mb-8">
          <div
            className={cn(
              "inline-block transform transition-all duration-1000",
              showTrophy ? "scale-100 rotate-0 opacity-100" : "scale-0 rotate-180 opacity-0"
            )}
          >
            <Trophy className="w-24 h-24 text-amber-500 mx-auto mb-4 drop-shadow-glow" />
          </div>
          <h1 className="text-4xl font-bold mb-2">
            {isBoss ? "🎉 BOSS DEFEATED!" : "⭐ VICTORY!"}
          </h1>
          <p className="text-lg text-muted-foreground">
            You have triumphed in battle
          </p>
        </div>

        {/* Rewards Display */}
        <div
          className={cn(
            "space-y-4 mb-8 transform transition-all duration-700",
            showRewards ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          )}
        >
          <h2 className="text-2xl font-bold text-center mb-4 flex items-center justify-center gap-2">
            <Sparkles className="w-6 h-6 text-amber-500" />
            Rewards
            <Sparkles className="w-6 h-6 text-amber-500" />
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-6 bg-gradient-to-br from-amber-500/20 to-amber-600/20 border-amber-500/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Gem className="w-8 h-8 text-amber-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Gems</p>
                    <p className="text-3xl font-bold">+{rewards.gems}</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-primary/20 to-primary/30 border-primary/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-8 h-8 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Experience</p>
                    <p className="text-3xl font-bold">+{rewards.exp}</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {rewards.materials && Object.entries(rewards.materials).length > 0 && (
            <Card className="p-6 bg-card/50">
              <p className="font-bold mb-3">Materials Earned:</p>
              <div className="space-y-2">
                {Object.entries(rewards.materials).map(([name, amount]) => (
                  <div key={name} className="flex justify-between items-center">
                    <span className="text-sm">{name}</span>
                    <span className="font-bold">+{amount}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Continue Button */}
        <Button
          onClick={onContinue}
          size="lg"
          className="w-full text-lg h-14 group"
        >
          Continue
          <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
        </Button>
      </Card>
    </div>
  );
};
