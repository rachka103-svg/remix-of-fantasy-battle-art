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
import { convertToBattleCharacter } from "@/utils/battleEngine";
import { performPowerBasedBattle } from "@/utils/powerBasedBattle";
import { CampaignDialogue } from "@/components/CampaignDialogue";
import { CombatLog } from "@/components/CombatLog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Trophy, Star, ChevronRight, Lock, CheckCircle2, Crown, Skull, Users } from "lucide-react";

type DifficultyMode = "normal" | "hard" | "nightmare";

interface CombatAction {
  actor: string;
  action: string;
  damage?: number;
  isCritical?: boolean;
}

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
  const [battlePhase, setBattlePhase] = useState<"pre-dialogue" | "combat" | "post-dialogue" | "complete">("complete");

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
      if (!user) { navigate("/auth"); return; }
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
    if (inventory.ownedCards.length > 0) {
      setPlayerTeam([...inventory.ownedCards].sort((a, b) => b.power - a.power).slice(0, 5));
    }
  }, [inventory.ownedCards]);

  const startStage = (id: number) => {
    if (id > highestStage + 1 || playerTeam.length === 0) { toast.error("Cannot start stage!"); return; }
    setSelectedStage(id);
    const data = getStageData(id);
    if (data?.preDialogue?.length) {
      setCurrentDialogue(data.preDialogue);
      setIsBossCutscene(data.isBoss);
      setShowDialogue(true);
      setBattlePhase("pre-dialogue");
    } else startBattle(id);
  };

  const startBattle = async (id: number) => {
    setIsBattling(true);
    setCombatLog([]);
    setBattlePhase("combat");
    const data = getStageData(id);
    if (!data) return;
    const mult = difficulty === "hard" ? 1.5 : difficulty === "nightmare" ? 2.5 : 1.0;
    const enemies = data.isBoss ? [generateBossEnemy(id, "campaign", mult)] : generateEnemyTeam(id, data.enemyCount, "campaign", mult);
    const result = performPowerBasedBattle(playerTeam.map(convertToBattleCharacter), enemies.map(convertToBattleCharacter));
    
    for (const log of result.logs) {
      await new Promise(r => setTimeout(r, 500));
      setCombatLog(prev => [...prev, { actor: log.attacker, action: log.action, damage: log.damage, isCritical: log.action.includes("CRITICAL") }]);
    }
    await new Promise(r => setTimeout(r, 1000));
    
    if (result.victory) {
      const rewards = { gems: Math.floor((50 + id * 10) * mult), exp: Math.floor((100 + id * 20) * mult) };
      addGems(rewards.gems);
      addExpToPlayer(rewards.exp);
      addMaterials({ "Gold Coins": Math.floor((100 + id * 5) * mult), "Enhancement Stones": Math.floor((2 + id / 10) * mult) });
      playerTeam.forEach(c => c.instanceId && addExpToCard(c.instanceId, Math.floor(rewards.exp / playerTeam.length)));
      
      if (id >= highestStage) {
        setHighestStage(id + 1);
        const { data: { user } } = await supabase.auth.getUser();
        if (user) await supabase.from("player_stats").upsert({ user_id: user.id, highest_stage: id + 1 }, { onConflict: 'user_id' });
        if (id === 50 && difficulty === "normal") { setUnlockedDifficulties(p => [...p, "hard"]); toast.success("🎉 HARD MODE UNLOCKED!"); }
        if (id === 50 && difficulty === "hard") { setUnlockedDifficulties(p => [...p, "nightmare"]); toast.success("🎉 NIGHTMARE MODE UNLOCKED!"); }
      }
      setIsBattling(false);
      if (data.postDialogue?.length) {
        setCurrentDialogue(data.postDialogue);
        setIsBossCutscene(data.isBoss);
        setShowDialogue(true);
        setBattlePhase("post-dialogue");
      } else {
        toast.success(data.isBoss ? `🏆 BOSS DEFEATED! +${rewards.gems} gems` : `⭐ Victory! +${rewards.gems} gems`, { duration: 5000 });
        setBattlePhase("complete");
        setSelectedStage(null);
      }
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
            <Trophy className="w-10 h-10 text-amber-500" />Campaign Mode<Trophy className="w-10 h-10 text-amber-500" />
          </h1>
          <p className="text-muted-foreground mb-4">50 legendary stages with story, bosses & rewards</p>
          <div className="max-w-2xl mx-auto">
            <div className="flex justify-between text-sm mb-2"><span>Stage {highestStage} / 50</span><span>{Math.floor((highestStage / 50) * 100)}%</span></div>
            <Progress value={(highestStage / 50) * 100} className="h-3" />
          </div>
        </div>

        <Card className="mb-6 p-4">
          <h3 className="font-bold mb-3 flex items-center gap-2"><Star className="w-5 h-5" />Difficulty</h3>
          <div className="flex gap-3">
            <Button variant={difficulty === "normal" ? "default" : "outline"} onClick={() => setDifficulty("normal")} className="flex-1">Normal</Button>
            <Button variant={difficulty === "hard" ? "default" : "outline"} onClick={() => setDifficulty("hard")} disabled={!unlockedDifficulties.includes("hard")} className="flex-1">
              {unlockedDifficulties.includes("hard") ? "Hard (1.5x)" : <><Lock className="w-4 h-4 mr-2" />Hard</>}
            </Button>
            <Button variant={difficulty === "nightmare" ? "default" : "outline"} onClick={() => setDifficulty("nightmare")} disabled={!unlockedDifficulties.includes("nightmare")} className="flex-1">
              {unlockedDifficulties.includes("nightmare") ? "Nightmare (2.5x)" : <><Lock className="w-4 h-4 mr-2" />Nightmare</>}
            </Button>
          </div>
        </Card>

        {isBattling && selectedStage && (
          <Card className="mb-6 p-6"><div className="text-center mb-6"><h2 className="text-2xl font-bold mb-2">{getStageData(selectedStage)?.name}</h2></div>
            <CombatLog actions={combatLog} isPlaying={isBattling} /><p className="text-center mt-4 text-muted-foreground animate-pulse">Battle in progress...</p></Card>
        )}

        {!isBattling && (
          <Tabs defaultValue="1"><TabsList className="grid w-full grid-cols-5 mb-6">
            {[1,2,3,4,5].map(c => <TabsTrigger key={c} value={String(c)}>Ch {c}</TabsTrigger>)}
          </TabsList>
          {[1,2,3,4,5].map(ch => (
            <TabsContent key={ch} value={String(ch)}><ScrollArea className="h-[600px]"><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {getChapterStages(ch).map(s => {
                const status = s.id > highestStage ? "locked" : s.id < highestStage ? "completed" : "available";
                return <Card key={s.id} className={`p-4 cursor-pointer hover:shadow-lg ${status === "locked" ? "opacity-50" : ""} ${status === "completed" ? "border-green-500/50" : ""} ${s.isBoss ? "border-amber-500 bg-amber-500/5" : ""}`} onClick={() => status !== "locked" && startStage(s.id)}>
                  <div className="flex justify-between mb-2"><div className="flex gap-2">{status === "completed" && <CheckCircle2 className="w-5 h-5 text-green-500"/>}{status === "locked" && <Lock className="w-5 h-5"/>}{s.isBoss && <Skull className="w-5 h-5 text-amber-500"/>}<h3 className="font-bold">{s.name}</h3></div><Badge variant={s.isBoss ? "destructive" : "secondary"}>S{s.id}</Badge></div>
                  <p className="text-sm text-muted-foreground mb-3">{s.description}</p><div className="flex justify-between text-xs"><span className="flex gap-1"><Users className="w-3 h-3"/>{s.enemyCount}</span>{status !== "locked" && <Button size="sm" variant={s.isBoss ? "destructive" : "default"}>{status === "completed" ? "Replay" : "Start"}<ChevronRight className="w-4 h-4"/></Button>}</div>
                </Card>;
              })}
            </div></ScrollArea></TabsContent>
          ))}
          </Tabs>
        )}
      </div>
      <CampaignDialogue isOpen={showDialogue} dialogue={currentDialogue} onComplete={() => { setShowDialogue(false); battlePhase === "pre-dialogue" && selectedStage ? startBattle(selectedStage) : battlePhase === "post-dialogue" && (setBattlePhase("complete"), setSelectedStage(null)); }} isBossCutscene={isBossCutscene} />
    </div>
  );
};

export default Campaign;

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
