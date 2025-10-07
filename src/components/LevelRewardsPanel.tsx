import { useState, useCallback, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, Gem, Box, Gift, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { getLevelRewards, getUnclaimedRewards } from "@/utils/levelRewards";
import { usePlayerInventory } from "@/hooks/usePlayerInventory";

export const LevelRewardsPanel = () => {
  const { inventory, addGems, addMaterials } = usePlayerInventory();
  const [lastClaimedLevel, setLastClaimedLevel] = useState(
    Math.floor(inventory.playerLevel / 5) * 5
  );
  
  const unclaimedRewards = getUnclaimedRewards(
    inventory.playerLevel,
    lastClaimedLevel
  );
  
  const nextMilestone = Math.ceil(inventory.playerLevel / 5) * 5;
  const nextReward = getLevelRewards(nextMilestone);

  const handleClaimRewards = useCallback(() => {
    if (unclaimedRewards.length === 0) return;

    let totalGems = 0;
    const totalMaterials: { [key: string]: number } = {};

    unclaimedRewards.forEach((reward) => {
      totalGems += reward.gems;
      Object.entries(reward.materials).forEach(([material, amount]) => {
        totalMaterials[material] = (totalMaterials[material] || 0) + amount;
      });
    });

    addGems(totalGems);
    addMaterials(totalMaterials);
    setLastClaimedLevel(inventory.playerLevel);

    toast.success(
      `🎁 Claimed ${unclaimedRewards.length} level milestone(s)! +${totalGems} gems!`
    );
  }, [unclaimedRewards, addGems, addMaterials, inventory.playerLevel]);

  useEffect(() => {
    // Auto-claim when player levels up past milestone
    if (unclaimedRewards.length > 0 && inventory.playerLevel > lastClaimedLevel) {
      // Show notification but don't auto-claim
    }
  }, [inventory.playerLevel, lastClaimedLevel, unclaimedRewards.length]);

  return (
    <Card className="p-6 gradient-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <Gift className="w-5 h-5 text-accent" />
          Level Rewards
        </h3>
        <Badge variant="outline">Level {inventory.playerLevel}</Badge>
      </div>

      {/* Unclaimed Rewards */}
      {unclaimedRewards.length > 0 && (
        <div className="mb-4 p-4 bg-accent/10 border border-accent/30 rounded-lg animate-pulse">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-accent" />
              <span className="font-bold text-accent">
                {unclaimedRewards.length} Unclaimed Reward{unclaimedRewards.length > 1 ? "s" : ""}!
              </span>
            </div>
          </div>
          
          <div className="space-y-2 mb-3">
            {unclaimedRewards.map((reward) => (
              <div key={reward.level} className="text-sm">
                <div className="font-semibold text-accent mb-1">
                  Level {reward.level} Milestone
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-1">
                    <Gem className="w-3 h-3 text-amber-500" />
                    <span className="text-amber-500">+{reward.gems} Gems</span>
                  </div>
                  {Object.entries(reward.materials).map(([material, amount]) => (
                    <div key={material} className="flex items-center gap-1">
                      <Box className="w-3 h-3 text-green-500" />
                      <span className="text-green-500">
                        +{amount} {material}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <Button
            onClick={handleClaimRewards}
            variant="premium"
            className="w-full"
          >
            <Trophy className="w-4 h-4 mr-2" />
            Claim All Rewards
          </Button>
        </div>
      )}

      {/* Next Milestone */}
      {nextReward && (
        <div className="p-4 bg-secondary/50 rounded-lg">
          <div className="text-sm font-semibold mb-2 text-muted-foreground">
            Next Milestone: Level {nextMilestone}
          </div>
          <div className="text-xs text-muted-foreground mb-2">
            {nextMilestone - inventory.playerLevel} level{nextMilestone - inventory.playerLevel > 1 ? "s" : ""} remaining
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-1">
              <Gem className="w-3 h-3 text-amber-500/50" />
              <span className="text-muted-foreground">{nextReward.gems} Gems</span>
            </div>
            {Object.entries(nextReward.materials).map(([material, amount]) => (
              <div key={material} className="flex items-center gap-1">
                <Box className="w-3 h-3 text-green-500/50" />
                <span className="text-muted-foreground">
                  {amount} {material}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 text-xs text-center text-muted-foreground">
        💎 Rewards every 5 levels • 🎁 Bigger rewards every 10 levels
      </div>
    </Card>
  );
};