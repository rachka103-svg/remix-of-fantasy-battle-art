import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Gift, CheckCircle } from "lucide-react";

interface Milestone {
  id: string;
  milestone_type: string;
  milestone_value: number;
  gems_reward: number;
  claimed: boolean;
}

const MILESTONES = [
  { type: "stage", value: 10, gems: 100, label: "Reach Stage 10" },
  { type: "stage", value: 25, gems: 250, label: "Reach Stage 25" },
  { type: "stage", value: 50, gems: 500, label: "Reach Stage 50" },
  { type: "stage", value: 100, gems: 1000, label: "Reach Stage 100" },
  { type: "power", value: 10000, gems: 200, label: "Reach 10,000 Power" },
  { type: "power", value: 50000, gems: 500, label: "Reach 50,000 Power" },
  { type: "battles", value: 100, gems: 150, label: "Complete 100 Battles" },
  { type: "battles", value: 500, gems: 400, label: "Complete 500 Battles" },
];

export const MilestonesPanel = () => {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [playerStats, setPlayerStats] = useState<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadMilestones();
    loadPlayerStats();
  }, []);

  const loadMilestones = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("milestones")
        .select("*")
        .eq("user_id", user.id);

      if (data) {
        setMilestones(data);
      }
    } catch (error) {
      console.error("Error loading milestones:", error);
    }
  };

  const loadPlayerStats = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("player_stats")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      setPlayerStats(data);
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const claimMilestone = async (milestone: typeof MILESTONES[0]) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: existing } = await supabase
        .from("milestones")
        .select("*")
        .eq("user_id", user.id)
        .eq("milestone_type", milestone.type)
        .eq("milestone_value", milestone.value)
        .maybeSingle();

      if (existing?.claimed) {
        toast({
          title: "Already Claimed",
          description: "You've already claimed this milestone.",
          variant: "destructive",
        });
        return;
      }

      if (existing) {
        await supabase
          .from("milestones")
          .update({ claimed: true, claimed_at: new Date().toISOString() })
          .eq("id", existing.id);
      } else {
        await supabase.from("milestones").insert({
          user_id: user.id,
          milestone_type: milestone.type,
          milestone_value: milestone.value,
          gems_reward: milestone.gems,
          claimed: true,
          claimed_at: new Date().toISOString(),
        });
      }

      // Update player gems
      await supabase
        .from("player_stats")
        .update({ 
          total_gems: (playerStats?.total_gems || 0) + milestone.gems 
        })
        .eq("user_id", user.id);

      toast({
        title: "Milestone Claimed!",
        description: `You earned ${milestone.gems} gems!`,
      });

      loadMilestones();
      loadPlayerStats();
    } catch (error) {
      console.error("Error claiming milestone:", error);
      toast({
        title: "Error",
        description: "Failed to claim milestone",
        variant: "destructive",
      });
    }
  };

  const getMilestoneProgress = (milestone: typeof MILESTONES[0]) => {
    if (!playerStats) return 0;

    let current = 0;
    if (milestone.type === "stage") current = playerStats.highest_stage || 0;
    if (milestone.type === "power") current = playerStats.total_power || 0;
    if (milestone.type === "battles") current = playerStats.total_battles || 0;

    return Math.min((current / milestone.value) * 100, 100);
  };

  const canClaimMilestone = (milestone: typeof MILESTONES[0]) => {
    const progress = getMilestoneProgress(milestone);
    const claimed = milestones.find(
      m => m.milestone_type === milestone.type && m.milestone_value === milestone.value
    )?.claimed;
    return progress >= 100 && !claimed;
  };

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Gift className="w-6 h-6 text-primary" />
        <h2 className="text-2xl font-bold">Milestones</h2>
      </div>

      <div className="space-y-4">
        {MILESTONES.map((milestone, index) => {
          const progress = getMilestoneProgress(milestone);
          const claimed = milestones.find(
            m => m.milestone_type === milestone.type && m.milestone_value === milestone.value
          )?.claimed;
          const canClaim = canClaimMilestone(milestone);

          return (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="font-semibold">{milestone.label}</p>
                  <p className="text-sm text-muted-foreground">
                    Reward: {milestone.gems} Gems
                  </p>
                </div>
                {claimed ? (
                  <Badge variant="secondary" className="gap-1">
                    <CheckCircle className="w-4 h-4" />
                    Claimed
                  </Badge>
                ) : canClaim ? (
                  <Button
                    size="sm"
                    onClick={() => claimMilestone(milestone)}
                  >
                    Claim
                  </Button>
                ) : (
                  <Badge variant="outline">{Math.floor(progress)}%</Badge>
                )}
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          );
        })}
      </div>
    </Card>
  );
};
