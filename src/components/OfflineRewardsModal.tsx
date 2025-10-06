import { Gift, Clock, Swords, Trophy, Star, Box } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { OfflineRewards } from "@/types/battle";

interface OfflineRewardsModalProps {
  rewards: OfflineRewards;
  onClaim: () => void;
}

const OfflineRewardsModal = ({ rewards, onClaim }: OfflineRewardsModalProps) => {
  const formatTime = (hours: number) => {
    if (hours < 1) {
      return `${Math.floor(hours * 60)} minutes`;
    }
    return `${hours.toFixed(1)} hours`;
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-6 gradient-card animate-scale-in">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/20 mb-4">
            <Gift className="w-10 h-10 text-primary animate-pulse" />
          </div>
          <h2 className="text-3xl font-bold gradient-primary bg-clip-text text-transparent mb-2">
            Welcome Back!
          </h2>
          <p className="text-muted-foreground">
            Your heroes were busy while you were away
          </p>
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              <span className="font-semibold">Time Away</span>
            </div>
            <span className="text-primary font-bold">{formatTime(rewards.timeAway)}</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Swords className="w-5 h-5 text-primary" />
              <span className="font-semibold">Battles Won</span>
            </div>
            <span className="text-primary font-bold">{rewards.battlesCompleted}</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-secondary/50 rounded-lg text-center">
              <Trophy className="w-5 h-5 text-amber-500 mx-auto mb-1" />
              <div className="text-xs text-muted-foreground">Gems</div>
              <div className="text-lg font-bold text-amber-500">+{rewards.gems}</div>
            </div>
            
            <div className="p-3 bg-secondary/50 rounded-lg text-center">
              <Star className="w-5 h-5 text-blue-500 mx-auto mb-1" />
              <div className="text-xs text-muted-foreground">EXP</div>
              <div className="text-lg font-bold text-blue-500">+{rewards.exp}</div>
            </div>
          </div>

          <div className="p-3 bg-secondary/50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Box className="w-4 h-4 text-primary" />
              <span className="font-semibold text-sm">Materials</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {Object.entries(rewards.materials).map(([material, amount]) => (
                <div key={material} className="flex justify-between">
                  <span className="text-muted-foreground">{material}:</span>
                  <span className="text-primary font-bold">+{amount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Button onClick={onClaim} variant="premium" size="lg" className="w-full">
          <Gift className="w-5 h-5 mr-2" />
          Claim Rewards
        </Button>
      </Card>
    </div>
  );
};

export default OfflineRewardsModal;
