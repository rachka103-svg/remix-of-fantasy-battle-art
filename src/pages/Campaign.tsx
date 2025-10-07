import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { usePlayerInventory } from "@/hooks/usePlayerInventory";
import { useAppLifecycle } from "@/hooks/useAppLifecycle";
import { Character } from "@/types/character";
import { campaignStages, getStageData, getChapterStages } from "@/data/campaignStory";
import { generateEnemyTeam, generateBossEnemy } from "@/utils/enemyGenerator";
import { performTurnBasedBattle } from "@/utils/battleEngine";
import { CampaignDialogue } from "@/components/CampaignDialogue";
import { CombatLog } from "@/components/CombatLog";
import { BattleScreen } from "@/components/BattleScreen";
import { VictoryScreen } from "@/components/VictoryScreen";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Trophy, Star, ChevronRight, Lock, CheckCircle2, Skull, Users } from "lucide-react";

type DifficultyMode = "normal" | "hard" | "nightmare";

interface CombatAction {
  actor: string;
  action: string;
  damage?: number;
  isCritical?: boolean;
}

const applyDifficultyToEnemy = (enemy: Character, multiplier: number): Character => {
  return {
    ...enemy,
    power: Math.floor(enemy.power * multiplier),
    stats: {
      ...enemy.stats,
      hp: Math.floor(enemy.stats.hp * multiplier),
      attack: Math.floor(enemy.stats.attack * multiplier),
      defense: Math.floor(enemy.stats.defense * multiplier),
      speed: Math.floor(enemy.stats.speed * Math.min(multiplier, 1.2)),
    }
  };
};

const Campaign = () => {
  const navigate = useNavigate();
  const { inventory, addGems, addExpToCard, addExpToPlayer, addMaterials } = usePlayerInventory();
  const [highestStage, setHighestStage] = useState(1);
  const [selectedStage, setSelectedStage] = useState<number | null>(null);
  const [difficulty, setDifficulty] = useState<DifficultyMode>("normal");
  const [unlockedDifficulties, setUnlockedDifficulties] = useState<DifficultyMode[]>(["normal"]);
  const [playerTeam, setPlayerTeam] = useState<Character[]>([]);
  const [showDialogue, setShowDialogue] = useState(false);
  const [currentDialogue, setCurrentDialogue] = useState<any[]>([]);
  const [isBossCutscene, setIsBossCutscene] = useState(false);
  const [isBattling, setIsBattling] = useState(false);
  const [combatLog, setCombatLog] = useState<CombatAction[]>([]);
  const [battlePhase, setBattlePhase] = useState<"pre-dialogue" | "intro" | "combat" | "victory" | "post-dialogue" | "complete">("complete");
  const [currentEnemyTeam, setCurrentEnemyTeam] = useState<Character[]>([]);
  const [battleRewards, setBattleRewards] = useState<{ gems: number; exp: number; materials?: Record<string, number> } | null>(null);

  useAppLifecycle({
    onBackground: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("player_stats").upsert({ user_id: user.id, highest_stage: highestStage }, { onConflict: 'user_id' });
      }
    }
  });

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { 
        toast.error("Please log in to play Campaign Mode");
        navigate("/auth"); 
        return; 
      }
      const { data: stats } = await supabase.from("player_stats").select("*").eq("user_id", user.id).maybeSingle();
      if (stats) {
        setHighestStage(stats.highest_stage || 1);
        const unlocked: DifficultyMode[] = ["normal"];
        if (stats.highest_stage >= 50) unlocked.push("hard");
        if (stats.highest_stage >= 100) unlocked.push("nightmare");
        setUnlockedDifficulties(unlocked);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (inventory.ownedCards.length > 0) {
      setPlayerTeam([...inventory.ownedCards].sort((a, b) => b.power - a.power).slice(0, 5));
    }
  }, [inventory.ownedCards]);

  const startStage = (id: number) => {
    if (id > highestStage + 1) { 
      toast.error("Complete previous stages first!"); 
      return; 
    }
    if (playerTeam.length === 0) { 
      toast.error("No heroes available! Summon heroes first.");
      navigate("/summon");
      return; 
    }
    setSelectedStage(id);
    const data = getStageData(id);
    if (data?.preDialogue?.length) {
      setCurrentDialogue(data.preDialogue);
      setIsBossCutscene(data.isBoss);
      setShowDialogue(true);
      setBattlePhase("pre-dialogue");
    } else {
      startBattle(id);
    }
  };

  const startBattle = async (id: number) => {
    setIsBattling(true);
    setCombatLog([]);
    const data = getStageData(id);
    if (!data) return;
    
    const mult = difficulty === "hard" ? 1.5 : difficulty === "nightmare" ? 2.5 : 1.0;
    const baseEnemies = data.isBoss 
      ? [generateBossEnemy(id, "campaign")] 
      : generateEnemyTeam(id, data.enemyCount, "campaign");
    
    const enemies = baseEnemies.map(e => applyDifficultyToEnemy(e, mult));
    setCurrentEnemyTeam(enemies);
    setBattlePhase("intro");
  };

  const proceedToCombat = async () => {
    if (!selectedStage) return;
    setBattlePhase("combat");
    const data = getStageData(selectedStage);
    if (!data) return;
    
    const mult = difficulty === "hard" ? 1.5 : difficulty === "nightmare" ? 2.5 : 1.0;
    const result = performTurnBasedBattle(playerTeam, currentEnemyTeam);
    
    for (const log of result.logs) {
      await new Promise(r => setTimeout(r, 500));
      setCombatLog(prev => [...prev, { 
        actor: log.attacker, 
        action: log.action, 
        damage: log.damage, 
        isCritical: log.action.includes("CRITICAL") 
      }]);
    }
    await new Promise(r => setTimeout(r, 1000));
    
    if (result.victory) {
      const rewards = { 
        gems: Math.floor((50 + selectedStage * 10) * mult), 
        exp: Math.floor((100 + selectedStage * 20) * mult),
        materials: { 
          "Gold Coins": Math.floor((100 + selectedStage * 5) * mult), 
          "Enhancement Stones": Math.floor((2 + selectedStage / 10) * mult) 
        }
      };
      addGems(rewards.gems);
      addExpToPlayer(rewards.exp);
      addMaterials(rewards.materials);
      playerTeam.forEach(c => {
        if (c.instanceId) {
          addExpToCard(c.instanceId, Math.floor(rewards.exp / playerTeam.length));
        }
      });
      
      if (selectedStage >= highestStage) {
        setHighestStage(selectedStage + 1);
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await supabase.from("player_stats").upsert({ 
            user_id: user.id, 
            highest_stage: selectedStage + 1 
          }, { onConflict: 'user_id' });
        }
        if (selectedStage === 50 && difficulty === "normal") { 
          setUnlockedDifficulties(p => [...p, "hard"]); 
          toast.success("🎉 HARD MODE UNLOCKED!"); 
        }
        if (selectedStage === 50 && difficulty === "hard") { 
          setUnlockedDifficulties(p => [...p, "nightmare"]); 
          toast.success("🎉 NIGHTMARE MODE UNLOCKED!"); 
        }
      }
      
      setIsBattling(false);
      setBattleRewards(rewards);
      setBattlePhase("victory");
    } else {
      setIsBattling(false);
      toast.error("💀 Defeat! Strengthen your team.");
      setBattlePhase("complete");
      setSelectedStage(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/95">
      <Navigation />
      <div className="container mx-auto p-6 pt-24">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold mb-2 flex items-center justify-center gap-3">
            <Trophy className="w-10 h-10 text-amber-500" />
            Campaign Mode
            <Trophy className="w-10 h-10 text-amber-500" />
          </h1>
          <p className="text-muted-foreground mb-4">
            50 legendary stages with story, bosses & rewards
          </p>
          <div className="max-w-2xl mx-auto">
            <div className="flex justify-between text-sm mb-2">
              <span>Stage {highestStage} / 50</span>
              <span>{Math.floor((highestStage / 50) * 100)}%</span>
            </div>
            <Progress value={(highestStage / 50) * 100} className="h-3" />
          </div>
        </div>

        <Card className="mb-6 p-4">
          <h3 className="font-bold mb-3 flex items-center gap-2">
            <Star className="w-5 h-5" />
            Difficulty Mode
          </h3>
          <div className="flex gap-3">
            <Button 
              variant={difficulty === "normal" ? "default" : "outline"} 
              onClick={() => setDifficulty("normal")} 
              className="flex-1"
            >
              Normal
            </Button>
            <Button 
              variant={difficulty === "hard" ? "default" : "outline"} 
              onClick={() => setDifficulty("hard")} 
              disabled={!unlockedDifficulties.includes("hard")} 
              className="flex-1"
            >
              {unlockedDifficulties.includes("hard") ? "Hard (1.5x)" : (
                <>
                  <Lock className="w-4 h-4 mr-2" />
                  Hard
                </>
              )}
            </Button>
            <Button 
              variant={difficulty === "nightmare" ? "default" : "outline"} 
              onClick={() => setDifficulty("nightmare")} 
              disabled={!unlockedDifficulties.includes("nightmare")} 
              className="flex-1"
            >
              {unlockedDifficulties.includes("nightmare") ? "Nightmare (2.5x)" : (
                <>
                  <Lock className="w-4 h-4 mr-2" />
                  Nightmare
                </>
              )}
            </Button>
          </div>
        </Card>

        {battlePhase === "intro" && selectedStage && (
          <BattleScreen
            playerTeam={playerTeam}
            enemyTeam={currentEnemyTeam}
            onAnimationComplete={proceedToCombat}
          />
        )}

        {battlePhase === "combat" && selectedStage && (
          <Card className="mb-6 p-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2">
                {getStageData(selectedStage)?.name}
              </h2>
            </div>
            <CombatLog actions={combatLog} isPlaying={isBattling} />
            <p className="text-center mt-4 text-muted-foreground animate-pulse">
              Battle in progress...
            </p>
          </Card>
        )}

        {!isBattling && (
          <Tabs defaultValue="1">
            <TabsList className="grid w-full grid-cols-5 mb-6">
              {[1, 2, 3, 4, 5].map(c => (
                <TabsTrigger key={c} value={String(c)}>
                  Chapter {c}
                </TabsTrigger>
              ))}
            </TabsList>
            {[1, 2, 3, 4, 5].map(ch => (
              <TabsContent key={ch} value={String(ch)}>
                <ScrollArea className="h-[600px]">
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {getChapterStages(ch).map(s => {
                      const status = s.id > highestStage ? "locked" : s.id < highestStage ? "completed" : "available";
                      return (
                        <Card 
                          key={s.id} 
                          className={`p-4 cursor-pointer hover:shadow-lg transition-all ${
                            status === "locked" ? "opacity-50 cursor-not-allowed" : ""
                          } ${status === "completed" ? "border-green-500/50" : ""} ${
                            s.isBoss ? "border-amber-500 bg-amber-500/5" : ""
                          }`} 
                          onClick={() => status !== "locked" && startStage(s.id)}
                        >
                          <div className="flex justify-between mb-2">
                            <div className="flex gap-2 items-center">
                              {status === "completed" && (
                                <CheckCircle2 className="w-5 h-5 text-green-500"/>
                              )}
                              {status === "locked" && <Lock className="w-5 h-5"/>}
                              {s.isBoss && <Skull className="w-5 h-5 text-amber-500"/>}
                              <h3 className="font-bold">{s.name}</h3>
                            </div>
                            <Badge variant={s.isBoss ? "destructive" : "secondary"}>
                              Stage {s.id}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            {s.description}
                          </p>
                          <div className="flex justify-between text-xs items-center">
                            <span className="flex gap-1 items-center">
                              <Users className="w-3 h-3"/>
                              {s.enemyCount} {s.enemyCount === 1 ? "Enemy" : "Enemies"}
                            </span>
                            {status !== "locked" && (
                              <Button 
                                size="sm" 
                                variant={s.isBoss ? "destructive" : "default"}
                              >
                                {status === "completed" ? "Replay" : "Start"}
                                <ChevronRight className="w-4 h-4 ml-1"/>
                              </Button>
                            )}
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </ScrollArea>
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>
      
      {battlePhase === "victory" && battleRewards && selectedStage && (
        <VictoryScreen
          rewards={battleRewards}
          isBoss={getStageData(selectedStage)?.isBoss}
          onContinue={() => {
            const data = getStageData(selectedStage);
            if (data?.postDialogue?.length) {
              setCurrentDialogue(data.postDialogue);
              setIsBossCutscene(data.isBoss);
              setShowDialogue(true);
              setBattlePhase("post-dialogue");
            } else {
              setBattlePhase("complete");
              setSelectedStage(null);
              setBattleRewards(null);
            }
          }}
        />
      )}

      <CampaignDialogue 
        isOpen={showDialogue} 
        dialogue={currentDialogue} 
        onComplete={() => { 
          setShowDialogue(false); 
          if (battlePhase === "pre-dialogue" && selectedStage) {
            startBattle(selectedStage);
          } else if (battlePhase === "post-dialogue") {
            setBattlePhase("complete");
            setSelectedStage(null);
            setBattleRewards(null);
          }
        }} 
        isBossCutscene={isBossCutscene} 
      />
    </div>
  );
};

export default Campaign;
