import { useState, useEffect } from "react";
import { Play, Pause, FastForward, Trophy, Star, Box } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface IdleBattlePanelProps {
  currentStage: number;
  highestStage: number; // Last cleared stage
  onRewardsEarned: (gems: number, exp: number, materials: any) => void;
}

const IdleBattlePanel = ({ currentStage, highestStage, onRewardsEarned }: IdleBattlePanelProps) => {
  // Use highest cleared stage for idle battles
  const activeStage = Math.max(1, highestStage);
  const [isActive, setIsActive] = useState(true); // Auto-start idle battles
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [battlesCompleted, setBattlesCompleted] = useState(0);
  const [accumulatedRewards, setAccumulatedRewards] = useState({
    gems: 0,
    exp: 0,
    materials: {} as { [key: string]: number },
  });

  useEffect(() => {
    if (!isActive) return;

    const baseInterval = 3000 / speed; // 3 seconds per battle at 1x speed
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          // Battle complete - use activeStage (highest cleared)
          const gemsEarned = 15 + activeStage * 3;
          const expEarned = 30 + activeStage * 8;
          const materials = {
            "Gold Coins": 10 + activeStage * 2,
            "Enhancement Stones": Math.random() > 0.7 ? 1 : 0,
          };

          setAccumulatedRewards((prev) => ({
            gems: prev.gems + gemsEarned,
            exp: prev.exp + expEarned,
            materials: {
              ...prev.materials,
              "Gold Coins": (prev.materials["Gold Coins"] || 0) + materials["Gold Coins"],
              "Enhancement Stones": (prev.materials["Enhancement Stones"] || 0) + materials["Enhancement Stones"],
            },
          }));

          setBattlesCompleted((prev) => prev + 1);
          return 0;
        }
        return prev + (100 / (baseInterval / 100));
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isActive, speed, activeStage]);

  const handleToggle = () => {
    if (!isActive && battlesCompleted === 0) {
      toast.success("Idle battle started!");
    }
    setIsActive(!isActive);
  };

  const handleClaim = () => {
    if (battlesCompleted > 0) {
      onRewardsEarned(accumulatedRewards.gems, accumulatedRewards.exp, accumulatedRewards.materials);
      toast.success(`Claimed rewards from ${battlesCompleted} battles!`);
      setAccumulatedRewards({ gems: 0, exp: 0, materials: {} });
      setBattlesCompleted(0);
      setProgress(0);
    }
  };

  const speeds = [1, 2, 4];

  return (
    <Card className="p-6 gradient-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <FastForward className="w-5 h-5 text-primary" />
          Idle Battle
        </h3>
        <Badge variant="outline">Stage {activeStage}</Badge>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-muted-foreground">Battle Progress</span>
            <span className="text-sm font-bold text-primary">{Math.floor(progress)}%</span>
          </div>
          <Progress value={progress} className="h-3" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-secondary/50 rounded-lg">
            <div className="text-xs text-muted-foreground mb-1">Battles</div>
            <div className="text-lg font-bold text-primary">{battlesCompleted}</div>
          </div>
          <div className="p-3 bg-secondary/50 rounded-lg">
            <div className="text-xs text-muted-foreground mb-1">Speed</div>
            <div className="text-lg font-bold text-primary">{speed}x</div>
          </div>
        </div>

        {battlesCompleted > 0 && (
          <div className="p-3 bg-secondary/50 rounded-lg space-y-2">
            <div className="text-sm font-semibold mb-2">Pending Rewards</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1">
                <Trophy className="w-3 h-3 text-amber-500" />
                <span className="text-amber-500">+{accumulatedRewards.gems} Gems</span>
              </div>
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 text-blue-500" />
                <span className="text-blue-500">+{accumulatedRewards.exp} EXP</span>
              </div>
              {Object.entries(accumulatedRewards.materials).map(([material, amount]) => (
                amount > 0 && (
                  <div key={material} className="flex items-center gap-1 col-span-2">
                    <Box className="w-3 h-3 text-green-500" />
                    <span className="text-green-500">+{amount} {material}</span>
                  </div>
                )
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <Button
            onClick={handleToggle}
            variant={isActive ? "outline" : "hero"}
            className="flex-1"
          >
            {isActive ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
            {isActive ? "Pause" : "Start"}
          </Button>
          
          <Button
            onClick={() => setSpeed((prev) => speeds[(speeds.indexOf(prev) + 1) % speeds.length])}
            variant="outline"
          >
            <FastForward className="w-4 h-4 mr-1" />
            {speed}x
          </Button>
        </div>

        {battlesCompleted > 0 && (
          <Button onClick={handleClaim} variant="premium" className="w-full">
            <Trophy className="w-4 h-4 mr-2" />
            Claim Rewards
          </Button>
        )}
      </div>
    </Card>
  );
};

export default IdleBattlePanel;
