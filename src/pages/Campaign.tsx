import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import { TurnBasedBattle } from "@/components/TurnBasedBattle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Swords, Trophy, Star, Gem, ArrowLeft } from "lucide-react";
import { Character } from "@/types/character";
import { generateEnemyTeam, generateBossEnemy } from "@/utils/enemyGenerator";
import { usePlayerInventory } from "@/hooks/usePlayerInventory";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import battleBg1 from "@/assets/battle-bg-1.jpg";
import battleBg2 from "@/assets/battle-bg-2.jpg";

interface CampaignStage {
  id: number;
  name: string;
  enemy: Character;
  rewards: {
    gems: number;
    exp: number;
  };
  background: string;
  isBoss: boolean;
}

const Campaign = () => {
  const navigate = useNavigate();
  const { inventory, addGems, addExpToPlayer, addExpToCard } = usePlayerInventory();
  const [currentStage, setCurrentStage] = useState(1);
  const [highestStage, setHighestStage] = useState(1);
  const [playerCharacter, setPlayerCharacter] = useState<Character | null>(null);
  const [stage, setStage] = useState<CampaignStage | null>(null);
  const [inBattle, setInBattle] = useState(false);
  const [showStageSelect, setShowStageSelect] = useState(true);

  // Load progress from cloud
  useEffect(() => {
    const loadProgress = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { data: stats } = await supabase
          .from("player_stats")
          .select("highest_stage")
          .eq("user_id", user.id)
          .maybeSingle();
        
        if (stats) {
          setHighestStage(stats.highest_stage || 1);
          setCurrentStage(stats.highest_stage || 1);
        }
      }
    };
    
    loadProgress();
  }, []);

  const generateStage = (stageNumber: number): CampaignStage => {
    const isBoss = stageNumber % 5 === 0;
    const enemy = isBoss 
      ? generateBossEnemy(stageNumber, "campaign")
      : generateEnemyTeam(stageNumber, 1, "campaign")[0];

    const stageName = isBoss 
      ? `Boss Stage ${stageNumber}` 
      : `Stage ${stageNumber}`;

    return {
      id: stageNumber,
      name: stageName,
      enemy,
      rewards: {
        gems: isBoss ? 100 + stageNumber * 20 : 30 + stageNumber * 5,
        exp: isBoss ? 200 + stageNumber * 50 : 50 + stageNumber * 10,
      },
      background: stageNumber % 2 === 0 ? battleBg2 : battleBg1,
      isBoss,
    };
  };

  const startStage = (stageNumber: number) => {
    if (inventory.ownedCards.length === 0) {
      toast.error("You need at least one character to battle!");
      navigate("/summon");
      return;
    }

    // Select strongest character from inventory
    const strongest = inventory.ownedCards.reduce((prev, current) => 
      current.power > prev.power ? current : prev
    );

    setPlayerCharacter(strongest);
    setStage(generateStage(stageNumber));
    setInBattle(true);
    setShowStageSelect(false);
  };

  const handleVictory = async () => {
    if (!stage || !playerCharacter) return;

    // Award rewards
    addGems(stage.rewards.gems);
    addExpToPlayer(stage.rewards.exp);
    
    if (playerCharacter.instanceId) {
      addExpToCard(playerCharacter.instanceId, stage.rewards.exp);
    }

    // Update highest stage
    if (currentStage >= highestStage) {
      const newHighest = currentStage + 1;
      setHighestStage(newHighest);
      setCurrentStage(newHighest);

      // Save to cloud
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from("player_stats")
          .upsert({
            user_id: user.id,
            highest_stage: newHighest,
          });
      }
    } else {
      setCurrentStage(currentStage + 1);
    }

    toast.success(`🎉 Victory! +${stage.rewards.gems} gems, +${stage.rewards.exp} EXP!`);
    
    // Return to stage select
    setTimeout(() => {
      setInBattle(false);
      setShowStageSelect(true);
      setStage(null);
    }, 2000);
  };

  const handleDefeat = () => {
    toast.error("💀 Defeated! Try upgrading your character.");
    setTimeout(() => {
      setInBattle(false);
      setShowStageSelect(true);
      setStage(null);
    }, 2000);
  };

  const goBack = () => {
    setInBattle(false);
    setShowStageSelect(true);
    setStage(null);
  };

  if (inBattle && stage && playerCharacter) {
    return (
      <div className="min-h-screen pb-20" style={{ backgroundImage: `url(${stage.background})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="bg-background/90 min-h-screen">
          <Navigation />
          <div className="container mx-auto p-4 pt-20">
            <div className="mb-4 flex items-center justify-between">
              <Button variant="outline" onClick={goBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Badge variant={stage.isBoss ? "destructive" : "default"} className="text-lg px-4 py-2">
                {stage.isBoss && "⚔️ BOSS: "}{stage.name}
              </Badge>
              <div />
            </div>

            <Card className="p-6 bg-background/95 backdrop-blur">
              <TurnBasedBattle
                playerCharacter={playerCharacter}
                enemyCharacter={stage.enemy}
                onVictory={handleVictory}
                onDefeat={handleDefeat}
              />
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      <Navigation />
      <div className="container mx-auto p-4 pt-20">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <Card className="p-6 mb-6 bg-gradient-to-r from-primary/20 to-secondary/20">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">Campaign Mode</h1>
                <p className="text-muted-foreground">Turn-based battles against challenging foes</p>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground">Highest Stage</div>
                <div className="text-3xl font-bold flex items-center gap-2">
                  <Trophy className="w-8 h-8 text-yellow-500" />
                  {highestStage}
                </div>
              </div>
            </div>
          </Card>

          {/* Current Stage Info */}
          <Card className="p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Current Progress</h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="font-medium">Stage {currentStage}</span>
                  <span className="text-muted-foreground">
                    {currentStage % 5 === 0 ? "⚔️ BOSS STAGE" : "Normal Stage"}
                  </span>
                </div>
                <Progress value={(currentStage % 5) * 20} className="h-3" />
                <p className="text-xs text-muted-foreground mt-1">
                  {5 - (currentStage % 5)} stages until next boss
                </p>
              </div>
            </div>
          </Card>

          {/* Stage Selection */}
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">Select Stage</h2>
            <div className="grid gap-3">
              {/* Current Stage */}
              <Card 
                className="p-4 cursor-pointer hover:bg-accent transition-colors border-2 border-primary"
                onClick={() => startStage(currentStage)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                      <Swords className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <div className="font-bold flex items-center gap-2">
                        Stage {currentStage}
                        {currentStage % 5 === 0 && <Badge variant="destructive">BOSS</Badge>}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Rewards: {currentStage % 5 === 0 ? 100 + currentStage * 20 : 30 + currentStage * 5} gems
                      </div>
                    </div>
                  </div>
                  <Button>
                    Battle
                    <Swords className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </Card>

              {/* Previous Stages (Last 5) */}
              {Array.from({ length: Math.min(5, currentStage - 1) }, (_, i) => {
                const stageNum = currentStage - (i + 1);
                return (
                  <Card 
                    key={stageNum}
                    className="p-4 cursor-pointer hover:bg-accent transition-colors opacity-75"
                    onClick={() => startStage(stageNum)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center">
                          <Star className="w-6 h-6 text-yellow-500" />
                        </div>
                        <div>
                          <div className="font-bold flex items-center gap-2">
                            Stage {stageNum}
                            {stageNum % 5 === 0 && <Badge variant="outline">BOSS</Badge>}
                            <Badge variant="outline">Cleared</Badge>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Replay for rewards
                          </div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        Replay
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          </Card>

          {/* Info Card */}
          <Card className="p-6 mt-6 bg-secondary/20">
            <h3 className="font-bold mb-2">How It Works</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Your strongest character automatically enters battle</li>
              <li>• Every 5th stage is a powerful BOSS battle</li>
              <li>• Defeat enemies to progress and earn gems & experience</li>
              <li>• Enemies get stronger as you advance</li>
              <li>• Replay previous stages to farm rewards</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Campaign;
