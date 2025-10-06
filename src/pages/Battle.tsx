import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import IdleBattlePanel from "@/components/IdleBattlePanel";
import { MilestonesPanel } from "@/components/MilestonesPanel";
import OfflineRewardsModal from "@/components/OfflineRewardsModal";
import EnemyFormation from "@/components/EnemyFormation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Swords, Shield, Zap, Heart, Trophy, Star, Skull, TowerControl, Gem, Box, Users, Sparkles } from "lucide-react";
import BattleFormation from "@/components/BattleFormation";
import { Character } from "@/types/character";
import { historicalCharacters } from "@/data/historicalCharacters";
import { toast } from "sonner";
import battleBg1 from "@/assets/battle-bg-1.jpg";
import battleBg2 from "@/assets/battle-bg-2.jpg";
import { calculateOfflineRewards, clearOfflineData, saveOfflineTime } from "@/utils/offlineRewards";
import { worldBosses } from "@/data/bosses";
import { Boss, TowerFloor } from "@/types/battle";
import { supabase } from "@/integrations/supabase/client";

interface Stage {
  id: number;
  name: string;
  difficulty: "Easy" | "Normal" | "Hard" | "Expert" | "Nightmare";
  enemies: number;
  recommendedPower: number;
  rewards: {
    gems: number;
    exp: number;
  };
  background: string;
  cleared: boolean;
  chapterTitle?: string;
  storyText?: string;
  enemyTeam?: Character[];
  isBoss?: boolean;
}

const initialStages: Stage[] = [
  { id: 1, name: "Mystic Forest", difficulty: "Easy", enemies: 3, recommendedPower: 5000, rewards: { gems: 50, exp: 100 }, background: battleBg1, cleared: false, enemyTeam: historicalCharacters.slice(0, 3) },
  { id: 2, name: "Ancient Ruins", difficulty: "Easy", enemies: 3, recommendedPower: 7000, rewards: { gems: 60, exp: 120 }, background: battleBg2, cleared: false, enemyTeam: historicalCharacters.slice(3, 6) },
  { id: 3, name: "Crystal Caverns", difficulty: "Normal", enemies: 4, recommendedPower: 10000, rewards: { gems: 80, exp: 150 }, background: battleBg1, cleared: false, enemyTeam: historicalCharacters.slice(6, 10) },
  { id: 4, name: "Shadow Temple", difficulty: "Normal", enemies: 4, recommendedPower: 12000, rewards: { gems: 100, exp: 180 }, background: battleBg2, cleared: false, enemyTeam: historicalCharacters.slice(10, 14) },
  { id: 5, name: "Volcanic Peak", difficulty: "Hard", enemies: 5, recommendedPower: 15000, rewards: { gems: 150, exp: 250 }, background: battleBg1, cleared: false, enemyTeam: historicalCharacters.slice(14, 19) },
  { id: 6, name: "Frozen Citadel", difficulty: "Hard", enemies: 5, recommendedPower: 18000, rewards: { gems: 180, exp: 300 }, background: battleBg2, cleared: false, enemyTeam: historicalCharacters.slice(19, 24) },
  { id: 7, name: "Sky Palace", difficulty: "Expert", enemies: 5, recommendedPower: 22000, rewards: { gems: 250, exp: 400 }, background: battleBg1, cleared: false, enemyTeam: historicalCharacters.slice(24, 29) },
  { id: 8, name: "Abyssal Depths", difficulty: "Expert", enemies: 6, recommendedPower: 26000, rewards: { gems: 300, exp: 500 }, background: battleBg2, cleared: false, enemyTeam: historicalCharacters.slice(29, 35) },
  { id: 9, name: "Celestial Arena", difficulty: "Nightmare", enemies: 6, recommendedPower: 32000, rewards: { gems: 400, exp: 700 }, background: battleBg1, cleared: false, enemyTeam: historicalCharacters.slice(35, 41) },
  { id: 10, name: "Void Dimension", difficulty: "Nightmare", enemies: 7, recommendedPower: 40000, rewards: { gems: 500, exp: 1000 }, background: battleBg2, cleared: false, storyText: "The first great trial approaches. Ancient powers stir in the void, preparing to test the strength of heroes...", enemyTeam: historicalCharacters.slice(41, 48) },
];

const difficultyColors = {
  Easy: "bg-green-500",
  Normal: "bg-blue-500",
  Hard: "bg-purple-500",
  Expert: "bg-orange-500",
  Nightmare: "bg-red-500",
};

interface BattleState {
  active: boolean;
  stage: Stage | null;
  playerHP: number;
  enemyHP: number;
  turn: number;
  log: string[];
}

const Battle = () => {
  const [stages, setStages] = useState<Stage[]>(initialStages);
  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);
  const [offlineRewards, setOfflineRewards] = useState<any>(null);
  const [currentStageProgress, setCurrentStageProgress] = useState(1);
  const [gems, setGems] = useState(500);
  const [materials, setMaterials] = useState<{ [key: string]: number }>({
    "Gold Coins": 1000,
    "Enhancement Stones": 50,
    "Skill Books": 5,
  });
  const [playerTeam, setPlayerTeam] = useState<Character[]>([]);
  const [collectedCards, setCollectedCards] = useState<Character[]>([]);
  const [isGeneratingStage, setIsGeneratingStage] = useState(false);

  // Load saved team and collection
  useEffect(() => {
    const savedTeam = localStorage.getItem("savedTeam");
    if (savedTeam) {
      try {
        const teamIds = JSON.parse(savedTeam);
        const team = teamIds.map((id: string) => 
          historicalCharacters.find(c => c.id === id)
        ).filter(Boolean) as Character[];
        setPlayerTeam(team);
      } catch (e) {
        console.error("Failed to load team", e);
      }
    }
    
    const savedCollection = localStorage.getItem("collectedCards");
    if (savedCollection) {
      try {
        const cardIds = JSON.parse(savedCollection);
        const cards = cardIds.map((id: string) => 
          historicalCharacters.find(c => c.id === id)
        ).filter(Boolean) as Character[];
        setCollectedCards(cards);
      } catch (e) {
        console.error("Failed to load collection", e);
        setCollectedCards(historicalCharacters.slice(0, 20)); // Initial collection
      }
    } else {
      setCollectedCards(historicalCharacters.slice(0, 20)); // Initial collection
    }
  }, []);
  
  const [battle, setBattle] = useState<BattleState>({
    active: false,
    stage: null,
    playerHP: 100,
    enemyHP: 100,
    turn: 1,
    log: [],
  });

  // Tower state
  const [towerFloors, setTowerFloors] = useState<TowerFloor[]>(
    Array.from({ length: 100 }, (_, i) => ({
      floor: i + 1,
      enemies: Math.min(3 + Math.floor(i / 10), 7),
      difficulty: 1 + i * 0.1,
      rewards: {
        gems: 50 + i * 10,
        exp: 100 + i * 20,
      },
      cleared: false,
    }))
  );

  // Check for offline rewards on mount
  useEffect(() => {
    const rewards = calculateOfflineRewards(currentStageProgress);
    if (rewards) {
      setOfflineRewards(rewards);
    }
    
    // Save time when component unmounts
    return () => {
      saveOfflineTime();
    };
  }, []);

  const handleClaimOfflineRewards = () => {
    if (offlineRewards) {
      setGems((prev) => prev + offlineRewards.gems);
      Object.entries(offlineRewards.materials).forEach(([material, amount]) => {
        setMaterials((prev) => ({
          ...prev,
          [material]: (prev[material] || 0) + (amount as number),
        }));
      });
      toast.success(`Claimed ${offlineRewards.gems} gems and materials!`);
      clearOfflineData();
      setOfflineRewards(null);
    }
  };

  const loadMoreStages = async () => {
    if (isGeneratingStage) return;
    
    setIsGeneratingStage(true);
    try {
      const newStageId = stages.length + 1;
      const isBossStage = newStageId % 10 === 0;
      
      const { data, error } = await supabase.functions.invoke('generate-campaign', {
        body: { currentStageCount: newStageId, isBossStage }
      });

      if (error) throw error;

      if (data?.error) {
        toast.error(data.error);
        return;
      }

      const difficultyMap: { [key: string]: "Easy" | "Normal" | "Hard" | "Expert" | "Nightmare" } = {
        "Easy": "Easy",
        "Medium": "Normal",
        "Hard": "Hard",
        "Nightmare": "Nightmare",
      };

      // Generate enemy team for the new stage
      let enemyCount: number;
      let availableEnemies: Character[];
      
      if (isBossStage) {
        enemyCount = 1;
        // Select legendary characters for boss
        const legendaryChars = historicalCharacters.filter(c => c.rarity === "Legendary");
        availableEnemies = legendaryChars.length > 0 
          ? [legendaryChars[Math.floor(Math.random() * legendaryChars.length)]]
          : [historicalCharacters[Math.floor(Math.random() * historicalCharacters.length)]];
      } else {
        enemyCount = data.enemies || 3;
        availableEnemies = [...historicalCharacters]
          .sort(() => Math.random() - 0.5)
          .slice(0, enemyCount);
      }

      const newStage: Stage = {
        id: newStageId,
        name: data.stageName,
        difficulty: difficultyMap[data.difficulty] || (isBossStage ? "Nightmare" : "Normal"),
        enemies: enemyCount,
        recommendedPower: 5000 + (newStageId - 1) * 2000,
        rewards: {
          gems: data.rewards?.gems || (isBossStage ? 500 + newStageId * 50 : 50 + newStageId * 10),
          exp: data.rewards?.exp || (isBossStage ? 1000 + newStageId * 100 : 100 + newStageId * 20),
        },
        background: newStageId % 2 === 0 ? battleBg2 : battleBg1,
        cleared: false,
        chapterTitle: data.chapterTitle,
        storyText: data.storyText,
        enemyTeam: availableEnemies,
        isBoss: isBossStage,
      };

      setStages(prev => [...prev, newStage]);
      toast.success(isBossStage 
        ? `🔥 BOSS STAGE UNLOCKED: ${data.chapterTitle || data.stageName}!` 
        : (data.chapterTitle ? `New Chapter: ${data.chapterTitle}` : `New stage unlocked: ${data.stageName}`)
      );
    } catch (error) {
      console.error('Error generating stage:', error);
      toast.error('Failed to generate new stage');
    } finally {
      setIsGeneratingStage(false);
    }
  };

  const handleIdleRewards = (gemsEarned: number, expEarned: number, materialsEarned: any) => {
    setGems((prev) => prev + gemsEarned);
    Object.entries(materialsEarned).forEach(([material, amount]) => {
      setMaterials((prev) => ({
        ...prev,
        [material]: (prev[material] || 0) + (amount as number),
      }));
    });
    
    // Add materials from battles
    setMaterials((prev) => ({
      ...prev,
      "Enhancement Stones": (prev["Enhancement Stones"] || 0) + Math.floor(Math.random() * 3 + 1),
      "Gold Coins": (prev["Gold Coins"] || 0) + Math.floor(Math.random() * 200 + 100),
    }));
  };

  const startBattle = (stage: Stage) => {
    setSelectedStage(stage);
    setBattle({
      active: true,
      stage,
      playerHP: 100,
      enemyHP: 100,
      turn: 1,
      log: [`Battle started at ${stage.name}!`],
    });
    toast.success(`Entering ${stage.name}!`);
  };

  const performAction = (action: "attack" | "skill" | "defend") => {
    if (!battle.active) return;

    const damage = action === "attack" ? 15 + Math.random() * 10 : action === "skill" ? 25 + Math.random() * 15 : 5;
    const enemyDamage = action === "defend" ? 5 + Math.random() * 5 : 10 + Math.random() * 10;

    const newEnemyHP = Math.max(0, battle.enemyHP - damage);
    const newPlayerHP = Math.max(0, battle.playerHP - enemyDamage);

    const actionText = action === "attack" ? "attacked" : action === "skill" ? "used skill" : "defended";
    const newLog = [
      ...battle.log,
      `Turn ${battle.turn}: You ${actionText} for ${damage.toFixed(0)} damage!`,
      `Enemy countered for ${enemyDamage.toFixed(0)} damage!`,
    ];

    if (newEnemyHP === 0) {
      newLog.push("🎉 VICTORY! Stage cleared!");
      const stageRewards = battle.stage!.rewards;
      setGems((prev) => prev + stageRewards.gems);
      
      // Mark stage as cleared
      setStages((prev) =>
        prev.map((s) => (s.id === battle.stage!.id ? { ...s, cleared: true } : s))
      );
      
      toast.success(`Victory! +${stageRewards.gems} gems, +${stageRewards.exp} EXP`);
      setTimeout(() => {
        setBattle({ ...battle, active: false, log: [] });
        setSelectedStage(null);
      }, 2000);
    } else if (newPlayerHP === 0) {
      newLog.push("💀 DEFEAT! Try again with a stronger team.");
      toast.error("Defeated! Build a stronger team and try again.");
      setTimeout(() => {
        setBattle({ ...battle, active: false, log: [] });
        setSelectedStage(null);
      }, 2000);
    }

    setBattle({
      ...battle,
      playerHP: newPlayerHP,
      enemyHP: newEnemyHP,
      turn: battle.turn + 1,
      log: newLog.slice(-6),
    });
  };

  const startBossBattle = (boss: Boss) => {
    toast.info(`Boss Battle: ${boss.name} - ${boss.difficulty}`);
    toast.warning("Boss battles require a full team of 5 heroes!");
  };

  const enterTowerFloor = (floor: TowerFloor) => {
    if (floor.floor > 1 && !towerFloors[floor.floor - 2].cleared) {
      toast.error("Clear previous floor first!");
      return;
    }
    toast.info(`Entering Tower Floor ${floor.floor}`);
  };

  if (battle.active && battle.stage) {
    return (
      <div className="min-h-screen pt-16">
        <Navigation />
        
        <div 
          className="relative min-h-screen bg-cover bg-center"
          style={{ backgroundImage: `url(${battle.stage.background})` }}
        >
          <div className="absolute inset-0 bg-black/60" />
          
          <div className="relative container mx-auto px-4 py-8">
            <div className="text-center mb-6">
              <h1 className="text-4xl font-bold gradient-primary bg-clip-text text-transparent mb-2">
                {battle.stage.name}
              </h1>
              <Badge className={difficultyColors[battle.stage.difficulty]}>
                {battle.stage.difficulty}
              </Badge>
            </div>

            {/* Battle Arena */}
            <div className="grid grid-cols-2 gap-8 mb-8 max-w-6xl mx-auto">
              {/* Player Side */}
              <Card className="p-4 gradient-card">
                <div className="text-center mb-3">
                  <h3 className="text-lg font-bold text-primary mb-2">Your Team</h3>
                  <Progress value={battle.playerHP} className="h-3 mb-2" />
                  <div className="flex items-center justify-center gap-2 font-bold">
                    <Heart className="w-4 h-4 text-red-500" />
                    {battle.playerHP.toFixed(0)}%
                  </div>
                </div>
                {playerTeam.length > 0 ? (
                  <BattleFormation team={playerTeam} />
                ) : (
                  <div className="flex justify-center py-8">
                    <Users className="w-16 h-16 text-muted-foreground/50" />
                  </div>
                )}
              </Card>

              {/* Enemy Side */}
              <Card className="p-4 gradient-card">
                <div className="text-center mb-3">
                  <h3 className="text-lg font-bold text-destructive mb-2">Enemy Forces</h3>
                  <Progress value={battle.enemyHP} className="h-3 mb-2" />
                  <div className="flex items-center justify-center gap-2 font-bold">
                    <Heart className="w-4 h-4 text-red-500" />
                    {battle.enemyHP.toFixed(0)}%
                  </div>
                </div>
                {battle.stage?.enemyTeam && battle.stage.enemyTeam.length > 0 ? (
                  <EnemyFormation enemies={battle.stage.enemyTeam} />
                ) : (
                  <div className="flex justify-center py-8">
                    <Swords className="w-24 h-24 text-destructive animate-pulse" />
                  </div>
                )}
              </Card>
            </div>

            {/* Actions */}
            <Card className="p-6 gradient-card max-w-4xl mx-auto mb-6">
              <h3 className="text-xl font-bold mb-4 text-center">Turn {battle.turn}</h3>
              <div className="grid grid-cols-3 gap-4">
                <Button 
                  onClick={() => performAction("attack")} 
                  variant="hero" 
                  size="lg"
                  className="h-20"
                >
                  <Swords className="w-6 h-6 mr-2" />
                  Attack
                </Button>
                <Button 
                  onClick={() => performAction("skill")} 
                  variant="premium" 
                  size="lg"
                  className="h-20"
                >
                  <Zap className="w-6 h-6 mr-2" />
                  Skill
                </Button>
                <Button 
                  onClick={() => performAction("defend")} 
                  variant="outline" 
                  size="lg"
                  className="h-20"
                >
                  <Shield className="w-6 h-6 mr-2" />
                  Defend
                </Button>
              </div>
            </Card>

            {/* Battle Log */}
            <Card className="p-4 max-w-4xl mx-auto gradient-card">
              <h4 className="font-bold mb-2">Battle Log</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                {battle.log.map((entry, i) => (
                  <div key={i} className="animate-fade-in">{entry}</div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16">
      <Navigation />
      
      {offlineRewards && (
        <OfflineRewardsModal
          rewards={offlineRewards}
          onClaim={handleClaimOfflineRewards}
        />
      )}
      
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold mb-2 gradient-primary bg-clip-text text-transparent">
            Battle System
          </h1>
          <p className="text-muted-foreground mb-4">
            Conquer stages, defeat bosses, and climb the tower
          </p>
          <div className="flex items-center justify-center gap-4">
            <div className="flex items-center gap-2">
              <Gem className="w-5 h-5 text-accent" />
              <span className="font-bold text-accent">{gems} Gems</span>
            </div>
            <div className="flex items-center gap-2">
              <Box className="w-5 h-5 text-green-500" />
              <span className="font-bold text-green-500">{materials["Gold Coins"]} Gold</span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2">
            <Tabs defaultValue="campaign" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="campaign">Campaign</TabsTrigger>
                <TabsTrigger value="boss">Boss Raid</TabsTrigger>
                <TabsTrigger value="tower">Tower</TabsTrigger>
              </TabsList>
              
              <TabsContent value="campaign" className="mt-6">
                {stages.slice(-1)[0]?.chapterTitle && (
                  <Card className="mb-6 anime-card border-primary/50 p-6">
                    <div className="text-center">
                      <h3 className="text-2xl font-bold gradient-anime bg-clip-text text-transparent mb-2">
                        {stages.slice(-1)[0].chapterTitle}
                      </h3>
                      <p className="text-muted-foreground">{stages.slice(-1)[0].storyText}</p>
                    </div>
                  </Card>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {stages.map((stage) => (
                    <Card 
                      key={stage.id} 
                      className={`overflow-hidden hover:scale-105 transition-transform cursor-pointer ${
                        stage.isBoss 
                          ? "border-4 border-destructive bg-gradient-to-br from-destructive/20 to-background animate-pulse" 
                          : "gradient-card"
                      }`}
                      onClick={() => startBattle(stage)}
                    >
                      <div 
                        className="h-24 bg-cover bg-center relative"
                        style={{ backgroundImage: `url(${stage.background})` }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                          <h3 className={`font-bold ${stage.isBoss ? 'text-destructive text-lg' : 'text-white'}`}>
                            {stage.isBoss && "👑 "}{stage.name}
                          </h3>
                          {stage.cleared && <Badge variant="secondary">✓ Cleared</Badge>}
                          {stage.isBoss && !stage.cleared && <Badge variant="destructive" className="animate-pulse">BOSS</Badge>}
                          {!stage.isBoss && (
                            <Badge className={difficultyColors[stage.difficulty]}>
                              {stage.difficulty}
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <div className="p-4 space-y-2">
                        {stage.storyText && (
                          <p className="text-xs text-muted-foreground italic line-clamp-2">
                            "{stage.storyText}"
                          </p>
                        )}
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Stage {stage.id}</span>
                          <span className={stage.isBoss ? "text-destructive font-bold" : "text-muted-foreground"}>
                            {stage.isBoss ? "BOSS BATTLE" : `${stage.enemies} Enemies`}
                          </span>
                        </div>
                        {stage.enemyTeam && stage.enemyTeam.length > 0 && (
                          <div className={`flex gap-1 ${stage.isBoss ? 'justify-center' : '-space-x-2'}`}>
                            {stage.enemyTeam.slice(0, 4).map((enemy, idx) => (
                              <img
                                key={idx}
                                src={enemy.image}
                                alt={enemy.name}
                                className={`${stage.isBoss ? 'w-16 h-16 border-4 shadow-lg shadow-destructive/50' : 'w-8 h-8 border-2'} rounded-full border-destructive object-cover`}
                                title={enemy.name}
                              />
                            ))}
                            {stage.enemyTeam.length > 4 && !stage.isBoss && (
                              <div className="w-8 h-8 rounded-full border-2 border-card bg-muted flex items-center justify-center text-xs">
                                +{stage.enemyTeam.length - 4}
                              </div>
                            )}
                          </div>
                        )}
                        <div className="flex justify-between text-xs">
                          <span className={stage.isBoss ? "text-accent font-bold" : ""}>
                            <Trophy className="w-3 h-3 inline" /> {stage.rewards.gems}
                          </span>
                          <span className={stage.isBoss ? "text-accent font-bold" : ""}>
                            <Star className="w-3 h-3 inline" /> {stage.rewards.exp}
                          </span>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
                
                <div className="mt-6 text-center">
                  <Button 
                    onClick={loadMoreStages} 
                    disabled={isGeneratingStage}
                    className="anime-card border-primary/50"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    {isGeneratingStage ? "Generating..." : "Generate Next Stage"}
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="boss" className="mt-6">
                <div className="grid gap-4">
                  {worldBosses.map((boss) => (
                    <Card 
                      key={boss.id}
                      className="overflow-hidden hover:scale-102 transition-transform cursor-pointer gradient-card"
                      onClick={() => startBossBattle(boss)}
                    >
                      <div className="flex">
                        <div 
                          className="w-32 h-32 bg-cover bg-center"
                          style={{ backgroundImage: `url(${boss.image})` }}
                        />
                        <div className="flex-1 p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="font-bold text-lg flex items-center gap-2">
                                <Skull className="w-5 h-5 text-red-500" />
                                {boss.name}
                              </h3>
                              <Badge className={difficultyColors[boss.difficulty]}>
                                {boss.difficulty}
                              </Badge>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                            <div><Heart className="w-3 h-3 inline" /> {boss.hp.toLocaleString()}</div>
                            <div><Swords className="w-3 h-3 inline" /> {boss.attack}</div>
                            <div><Shield className="w-3 h-3 inline" /> {boss.defense}</div>
                          </div>
                          <div className="flex gap-2 text-xs flex-wrap">
                            {boss.skills.map((skill) => (
                              <Badge key={skill} variant="outline" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="tower" className="mt-6">
                <div className="space-y-2 max-h-[600px] overflow-y-auto">
                  {towerFloors.slice(0, 20).map((floor) => (
                    <Card 
                      key={floor.floor}
                      className={`p-4 cursor-pointer hover:scale-102 transition-transform ${
                        floor.cleared ? 'opacity-60' : ''
                      }`}
                      onClick={() => enterTowerFloor(floor)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                            <TowerControl className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <div className="font-bold">Floor {floor.floor}</div>
                            <div className="text-xs text-muted-foreground">
                              {floor.enemies} Enemies
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          {floor.cleared ? (
                            <Badge variant="secondary">✓ Cleared</Badge>
                          ) : (
                            <div className="text-xs space-y-1">
                              <div><Trophy className="w-3 h-3 inline" /> {floor.rewards.gems}</div>
                              <div><Star className="w-3 h-3 inline" /> {floor.rewards.exp}</div>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
          
          <div>
          <div className="grid grid-cols-1 gap-6">
            <IdleBattlePanel 
              currentStage={currentStageProgress}
              onRewardsEarned={handleIdleRewards}
            />
            <MilestonesPanel />
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Battle;
