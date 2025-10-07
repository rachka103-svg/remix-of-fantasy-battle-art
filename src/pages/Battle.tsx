import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import IdleBattlePanel from "@/components/IdleBattlePanel";
import { SimpleBattle } from "@/components/SimpleBattle";
import { TurnBasedBattle } from "@/components/TurnBasedBattle";
import { TowerCharacterSelect } from "@/components/TowerCharacterSelect";
import { VictoryScreen } from "@/components/VictoryScreen";
import OfflineRewardsModal from "@/components/OfflineRewardsModal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Swords, Zap, Trophy, Star, Sparkles } from "lucide-react";
import { Character } from "@/types/character";
import { generateEnemyTeam, generateBossEnemy } from "@/utils/enemyGenerator";
import { usePlayerInventory } from "@/hooks/usePlayerInventory";
import { useAppLifecycle } from "@/hooks/useAppLifecycle";
import { toast } from "sonner";
import battleBg1 from "@/assets/battle-bg-1.jpg";
import battleBg2 from "@/assets/battle-bg-2.jpg";
import { calculateOfflineRewards, clearOfflineData, saveOfflineTime } from "@/utils/offlineRewards";
import { TowerFloor } from "@/types/battle";
import { supabase } from "@/integrations/supabase/client";
import { calculateEquipmentDrops, getBossGuaranteedDrop, formatEquipmentDrops } from "@/utils/equipmentDrops";

interface Stage {
  id: number;
  name: string;
  difficulty: "Easy" | "Normal" | "Hard" | "Expert" | "Nightmare";
  enemies: number;
  recommendedPower: number;
  rewards: { gems: number; exp: number };
  background: string;
  cleared: boolean;
  enemyTeam?: Character[];
  isBoss?: boolean;
}

const initialStages: Stage[] = [
  { id: 1, name: "Mystic Forest", difficulty: "Easy", enemies: 3, recommendedPower: 5000, rewards: { gems: 50, exp: 100 }, background: battleBg1, cleared: false, enemyTeam: generateEnemyTeam(1, 3, "campaign") },
  { id: 2, name: "Ancient Ruins", difficulty: "Easy", enemies: 3, recommendedPower: 7000, rewards: { gems: 60, exp: 120 }, background: battleBg2, cleared: false, enemyTeam: generateEnemyTeam(2, 3, "campaign") },
  { id: 3, name: "Crystal Caverns", difficulty: "Normal", enemies: 4, recommendedPower: 10000, rewards: { gems: 80, exp: 150 }, background: battleBg1, cleared: false, enemyTeam: generateEnemyTeam(3, 4, "campaign") },
  { id: 4, name: "Shadow Temple", difficulty: "Normal", enemies: 4, recommendedPower: 12000, rewards: { gems: 100, exp: 180 }, background: battleBg2, cleared: false, enemyTeam: generateEnemyTeam(4, 4, "campaign") },
  { id: 5, name: "Volcanic Peak", difficulty: "Hard", enemies: 5, recommendedPower: 15000, rewards: { gems: 150, exp: 250 }, background: battleBg1, cleared: false, enemyTeam: generateEnemyTeam(5, 5, "campaign") },
  { id: 6, name: "Frozen Citadel", difficulty: "Hard", enemies: 5, recommendedPower: 18000, rewards: { gems: 180, exp: 300 }, background: battleBg2, cleared: false, enemyTeam: generateEnemyTeam(6, 5, "campaign") },
  { id: 7, name: "Sky Palace", difficulty: "Expert", enemies: 5, recommendedPower: 22000, rewards: { gems: 250, exp: 400 }, background: battleBg1, cleared: false, enemyTeam: generateEnemyTeam(7, 5, "campaign") },
  { id: 8, name: "Abyssal Depths", difficulty: "Expert", enemies: 6, recommendedPower: 26000, rewards: { gems: 300, exp: 500 }, background: battleBg2, cleared: false, enemyTeam: generateEnemyTeam(8, 6, "campaign") },
  { id: 9, name: "Celestial Arena", difficulty: "Nightmare", enemies: 6, recommendedPower: 32000, rewards: { gems: 400, exp: 700 }, background: battleBg1, cleared: false, enemyTeam: generateEnemyTeam(9, 6, "campaign") },
  { id: 10, name: "Chapter 1 Boss", difficulty: "Nightmare", enemies: 1, recommendedPower: 40000, rewards: { gems: 500, exp: 1000 }, background: battleBg2, cleared: false, enemyTeam: [generateBossEnemy(10, "campaign")], isBoss: true },
];

const difficultyColors = {
  Easy: "bg-green-500",
  Normal: "bg-blue-500",
  Hard: "bg-purple-500",
  Expert: "bg-orange-500",
  Nightmare: "bg-red-500",
};

const Battle = () => {
  const { inventory, addMaterials, addGems, addExpToCard, addExpToPlayer } = usePlayerInventory();
  const [stages, setStages] = useState<Stage[]>([]);
  const [offlineRewards, setOfflineRewards] = useState<any>(null);
  const [highestStage, setHighestStage] = useState(1);
  const [playerTeam, setPlayerTeam] = useState<Character[]>([]);
  const [showSimpleBattle, setShowSimpleBattle] = useState(false);
  const [simpleBattleData, setSimpleBattleData] = useState<{playerTeam: Character[], enemyTeam: Character[], stage: Stage} | null>(null);
  const [showVictoryScreen, setShowVictoryScreen] = useState(false);
  const [victoryRewards, setVictoryRewards] = useState<any>(null);
  
  // Tower mode
  const [showTowerBattle, setShowTowerBattle] = useState(false);
  const [showTowerCharacterSelect, setShowTowerCharacterSelect] = useState(false);
  const [selectedTowerCharacter, setSelectedTowerCharacter] = useState<Character | null>(null);
  const [towerEnemy, setTowerEnemy] = useState<Character | null>(null);
  const [towerFloors] = useState<TowerFloor[]>(
    Array.from({ length: 100 }, (_, i) => ({
      floor: i + 1,
      enemies: Math.min(3 + Math.floor(i / 10), 7),
      difficulty: 1 + i * 0.1,
      rewards: { gems: 50 + i * 10, exp: 100 + i * 20 },
      cleared: false,
    }))
  );

  useAppLifecycle({
    onBackground: () => saveOfflineTime(),
    onBeforeUnload: () => saveOfflineTime(),
  });

  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: stats } = await supabase.from("player_stats").select("*").eq("user_id", user.id).maybeSingle();
        if (stats) {
          setHighestStage(stats.highest_stage || 1);
        }
      }
      
      const savedTeam = localStorage.getItem("savedTeam");
      if (savedTeam) {
        const teamInstanceIds = JSON.parse(savedTeam);
        const team = teamInstanceIds.map((id: string) => 
          inventory.ownedCards.find(c => c.instanceId === id)
        ).filter(Boolean) as Character[];
        setPlayerTeam(team);
      }
      
      setStages(initialStages.map(stage => ({
        ...stage,
        enemyTeam: stage.isBoss 
          ? [generateBossEnemy(stage.id, "campaign")]
          : generateEnemyTeam(stage.id, stage.enemies, "campaign")
      })));
    };
    loadData();
  }, [inventory.ownedCards]);

  useEffect(() => {
    const rewards = calculateOfflineRewards(highestStage);
    if (rewards) setOfflineRewards(rewards);
  }, []);

  const saveHighestStage = async (stage: number) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("player_stats").upsert({ user_id: user.id, highest_stage: stage }, { onConflict: 'user_id' });
    }
  };

  const startBattle = (stage: Stage) => {
    if (playerTeam.length === 0) {
      toast.error("Select a team first!");
      return;
    }
    
    if (stage.id > highestStage + 1) {
      toast.error("Complete previous stages first!");
      return;
    }

    const enemyTeam = stage.enemyTeam || generateEnemyTeam(stage.id, stage.enemies, "campaign");
    setSimpleBattleData({ playerTeam, enemyTeam, stage });
    setShowSimpleBattle(true);
  };

  const handleBattleVictory = async () => {
    if (!simpleBattleData) return;
    const { stage } = simpleBattleData;
    
    addGems(stage.rewards.gems);
    addExpToPlayer(stage.rewards.exp);
    
    const expPerCard = Math.floor(stage.rewards.exp / playerTeam.length);
    playerTeam.forEach(card => {
      if (card.instanceId) addExpToCard(card.instanceId, expPerCard);
    });
    
    const materials = {
      "Enhancement Stones": Math.floor(Math.random() * 3 + 1),
      "Gold Coins": Math.floor(Math.random() * 200 + 100),
    };
    addMaterials(materials);
    
    setStages(prev => prev.map(s => s.id === stage.id ? { ...s, cleared: true } : s));
    
    if (stage.id > highestStage) {
      setHighestStage(stage.id);
      await saveHighestStage(stage.id);
    }
    
    setVictoryRewards({ ...stage.rewards, materials });
    setShowSimpleBattle(false);
    setShowVictoryScreen(true);
  };

  const handleBattleDefeat = () => {
    toast.error("💀 Defeat! Strengthen your team!");
    setShowSimpleBattle(false);
    setSimpleBattleData(null);
  };

  const skipBattle = async (stage: Stage) => {
    if (playerTeam.length === 0) {
      toast.error("Select a team first!");
      return;
    }
    
    if (stage.id > highestStage + 1) {
      toast.error("Complete previous stages first!");
      return;
    }

    const enemyTeam = stage.enemyTeam || generateEnemyTeam(stage.id, stage.enemies, "campaign");
    const playerPower = playerTeam.reduce((sum, c) => sum + c.power, 0);
    const enemyPower = enemyTeam.reduce((sum, c) => sum + c.power, 0);
    
    if (playerPower > enemyPower) {
      addGems(stage.rewards.gems);
      addExpToPlayer(stage.rewards.exp);
      const expPerCard = Math.floor(stage.rewards.exp / playerTeam.length);
      playerTeam.forEach(card => {
        if (card.instanceId) addExpToCard(card.instanceId, expPerCard);
      });
      
      addMaterials({
        "Enhancement Stones": Math.floor(Math.random() * 3 + 1),
        "Gold Coins": Math.floor(Math.random() * 200 + 100),
      });
      
      setStages(prev => prev.map(s => s.id === stage.id ? { ...s, cleared: true } : s));
      if (stage.id > highestStage) {
        setHighestStage(stage.id);
        await saveHighestStage(stage.id);
      }
      
      toast.success(`⚡ Quick Victory! +${stage.rewards.gems} gems, +${stage.rewards.exp} EXP!`);
    } else {
      toast.error("💀 Defeat! Your team wasn't strong enough.");
    }
  };

  // Tower battles
  const enterTowerFloor = (floor: TowerFloor) => {
    if (floor.floor > 1 && !towerFloors[floor.floor - 2].cleared) {
      toast.error("Clear previous floor first!");
      return;
    }
    setShowTowerCharacterSelect(true);
  };

  const handleTowerCharacterSelected = (character: Character) => {
    const enemy = generateBossEnemy(towerFloors[0].floor, "tower");
    setSelectedTowerCharacter(character);
    setTowerEnemy(enemy);
    setShowTowerCharacterSelect(false);
    setShowTowerBattle(true);
  };

  const handleTowerVictory = () => {
    toast.success("⭐ Tower Floor Cleared!");
    setShowTowerBattle(false);
    setSelectedTowerCharacter(null);
  };

  const handleTowerDefeat = () => {
    toast.error("💀 Defeat!");
    setShowTowerBattle(false);
    setSelectedTowerCharacter(null);
  };

  if (showSimpleBattle && simpleBattleData) {
    return (
      <div className="min-h-screen pt-16">
        <Navigation />
        <SimpleBattle
          playerTeam={simpleBattleData.playerTeam}
          enemyTeam={simpleBattleData.enemyTeam}
          onVictory={handleBattleVictory}
          onDefeat={handleBattleDefeat}
          autoPlay={true}
        />
      </div>
    );
  }

  if (showTowerBattle && selectedTowerCharacter && towerEnemy) {
    return (
      <div className="min-h-screen pt-16">
        <Navigation />
        <TurnBasedBattle
          playerCharacter={selectedTowerCharacter}
          enemyCharacter={towerEnemy}
          onVictory={handleTowerVictory}
          onDefeat={handleTowerDefeat}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16">
      <Navigation />
      
      <VictoryScreen
        rewards={victoryRewards}
        isBoss={false}
        onContinue={() => {
          setShowVictoryScreen(false);
          setVictoryRewards(null);
          setSimpleBattleData(null);
        }}
      />

      <TowerCharacterSelect
        open={showTowerCharacterSelect}
        onSelect={handleTowerCharacterSelected}
        onClose={() => setShowTowerCharacterSelect(false)}
        characters={inventory.ownedCards}
      />

      {offlineRewards && (
        <OfflineRewardsModal
          rewards={offlineRewards}
          onClaim={() => {
            addGems(offlineRewards.gems);
            addMaterials(offlineRewards.materials);
            toast.success(`Claimed ${offlineRewards.gems} gems!`);
            clearOfflineData();
            setOfflineRewards(null);
          }}
        />
      )}

      <div className="container mx-auto p-4 space-y-6">
        <Card className="p-6">
          <h1 className="text-4xl font-bold mb-4 text-center">Battle Arena</h1>
          <Progress value={(highestStage / 100) * 100} className="mb-2" />
          <p className="text-center text-sm text-muted-foreground">Stage {highestStage} / 100</p>
        </Card>

        <Tabs defaultValue="campaign" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="campaign">Campaign</TabsTrigger>
            <TabsTrigger value="tower">Tower</TabsTrigger>
            <TabsTrigger value="idle">Idle</TabsTrigger>
          </TabsList>

          <TabsContent value="campaign" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {stages.map(stage => (
                <Card key={stage.id} className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold">{stage.name}</h3>
                      <Badge className={difficultyColors[stage.difficulty]}>{stage.difficulty}</Badge>
                    </div>
                    {stage.cleared && <Badge variant="secondary">✓</Badge>}
                  </div>
                  <div className="flex gap-4 text-sm mb-3">
                    <span><Trophy className="w-4 h-4 inline" /> {stage.rewards.gems}</span>
                    <span><Star className="w-4 h-4 inline" /> {stage.rewards.exp}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => startBattle(stage)} className="flex-1">
                      <Swords className="w-4 h-4 mr-2" />
                      Battle
                    </Button>
                    <Button onClick={() => skipBattle(stage)} variant="outline" className="flex-1">
                      <Zap className="w-4 h-4 mr-2" />
                      Skip
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="tower">
            <div className="space-y-2">
              {towerFloors.slice(0, 20).map(floor => (
                <Card key={floor.floor} className="p-4 cursor-pointer hover:scale-105 transition" onClick={() => enterTowerFloor(floor)}>
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold">Floor {floor.floor}</h3>
                      <p className="text-sm text-muted-foreground">{floor.enemies} Enemies</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm"><Trophy className="w-4 h-4 inline" /> {floor.rewards.gems}</p>
                      {floor.cleared && <Badge variant="secondary">Cleared</Badge>}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="idle">
            <IdleBattlePanel
              currentStage={highestStage}
              highestStage={highestStage}
              onRewardsEarned={(gems, exp, materials) => {
                addGems(gems);
                addExpToPlayer(exp);
                addMaterials(materials);
              }}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Battle;
