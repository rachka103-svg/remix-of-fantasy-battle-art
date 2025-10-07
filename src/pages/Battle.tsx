import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import IdleBattlePanel from "@/components/IdleBattlePanel";
import { MilestonesPanel } from "@/components/MilestonesPanel";
import OfflineRewardsModal from "@/components/OfflineRewardsModal";
import EnemyFormation from "@/components/EnemyFormation";
import { TowerCharacterSelect } from "@/components/TowerCharacterSelect";
import { TurnBasedBattle } from "@/components/TurnBasedBattle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Swords, Shield, Zap, Heart, Trophy, Star, Skull, TowerControl, Gem, Box, Users, Sparkles } from "lucide-react";
import BattleFormation from "@/components/BattleFormation";
import { Character } from "@/types/character";
import { historicalCharacters } from "@/data/historicalCharacters";
import { performTurnBasedBattle } from "@/utils/battleEngine";
import { generateEnemyTeam, generateBossEnemy } from "@/utils/enemyGenerator";
import { usePlayerInventory } from "@/hooks/usePlayerInventory";
import { useAppLifecycle } from "@/hooks/useAppLifecycle";
import { toast } from "sonner";
import battleBg1 from "@/assets/battle-bg-1.jpg";
import battleBg2 from "@/assets/battle-bg-2.jpg";
import { calculateOfflineRewards, clearOfflineData, saveOfflineTime } from "@/utils/offlineRewards";
import { worldBosses } from "@/data/bosses";
import { Boss, TowerFloor } from "@/types/battle";
import { supabase } from "@/integrations/supabase/client";
import { calculateEquipmentDrops, getBossGuaranteedDrop, formatEquipmentDrops } from "@/utils/equipmentDrops";
import { chapters, getChapterByStage } from "@/utils/chapterSystem";
import { Equipment } from "@/types/character";
import { LevelRewardsPanel } from "@/components/LevelRewardsPanel";
import { VictoryScreen } from "@/components/VictoryScreen";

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
  isTower?: boolean;
}

// Removed - now using dynamic enemy generator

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
  { id: 10, name: "Chapter 1 Boss", difficulty: "Nightmare", enemies: 1, recommendedPower: 40000, rewards: { gems: 500, exp: 1000 }, background: battleBg2, cleared: false, storyText: "The first great trial approaches. Ancient powers stir in the void, preparing to test the strength of heroes...", enemyTeam: [generateBossEnemy(10, "campaign")], isBoss: true },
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
  const { inventory, addMaterials, addGems, addExpToCard, addExpToPlayer } = usePlayerInventory();
  const [stages, setStages] = useState<Stage[]>([]);
  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);
  const [offlineRewards, setOfflineRewards] = useState<any>(null);
  const [currentStageProgress, setCurrentStageProgress] = useState(1);
  const [playerTeam, setPlayerTeam] = useState<Character[]>([]);
  const [isGeneratingStage, setIsGeneratingStage] = useState(false);
  const [selectedTowerCharacter, setSelectedTowerCharacter] = useState<Character | null>(null);
  const [showTowerCharacterSelect, setShowTowerCharacterSelect] = useState(false);
  const [highestStage, setHighestStage] = useState(1);
  const [showTurnBasedBattle, setShowTurnBasedBattle] = useState(false);
  const [towerEnemy, setTowerEnemy] = useState<Character | null>(null);
  const [showVictoryScreen, setShowVictoryScreen] = useState(false);
  const [victoryRewards, setVictoryRewards] = useState<any>(null);

  // Setup app lifecycle listeners for automatic saving
  useAppLifecycle({
    onBackground: () => {
      saveOfflineTime();
      console.log("Battle: Saving progress on background");
    },
    onBeforeUnload: () => {
      saveOfflineTime();
      console.log("Battle: Saving progress before unload");
    },
  });

  // Load saved data from cloud
  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        // Load player stats including highest stage
        const { data: stats } = await supabase
          .from("player_stats")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();
        
        if (stats) {
          setHighestStage(stats.highest_stage || 1);
          setCurrentStageProgress(stats.highest_stage || 1);
          console.log(`✅ Loaded progress: Stage ${stats.highest_stage}, Tower Floor ${stats.tower_floor}`);
        } else {
          // Try loading from localStorage backup
          const localStage = localStorage.getItem("battle_highest_stage");
          if (localStage) {
            const stage = parseInt(localStage);
            setHighestStage(stage);
            setCurrentStageProgress(stage);
            console.log(`✅ Loaded from localStorage backup: Stage ${stage}`);
          }
        }
      }
      
      // Load saved team
      const savedTeam = localStorage.getItem("savedTeam");
      if (savedTeam) {
        try {
          const teamInstanceIds = JSON.parse(savedTeam);
          const team = teamInstanceIds.map((instanceId: string) => 
            inventory.ownedCards.find(c => c.instanceId === instanceId)
          ).filter(Boolean) as Character[];
          setPlayerTeam(team);
        } catch (e) {
          console.error("Failed to load team", e);
        }
      }
      
      // Initialize stages with dynamically generated enemies
      const stagesWithEnemies = initialStages.map(stage => {
        // Regenerate enemies each time to ensure variety
        const isBoss = stage.isBoss || stage.id % 10 === 0;
        return {
          ...stage,
          enemyTeam: isBoss 
            ? [generateBossEnemy(stage.id, "campaign")]
            : generateEnemyTeam(stage.id, stage.enemies, "campaign")
        };
      });
      setStages(stagesWithEnemies);
    };
    
    loadData();

    // Listen for inventory updates from other tabs
    const handleInventoryUpdate = () => {
      const savedTeam = localStorage.getItem("savedTeam");
      if (savedTeam) {
        try {
          const teamInstanceIds = JSON.parse(savedTeam);
          const team = teamInstanceIds.map((instanceId: string) => 
            inventory.ownedCards.find(c => c.instanceId === instanceId)
          ).filter(Boolean) as Character[];
          setPlayerTeam(team);
        } catch (e) {
          console.error("Failed to reload team", e);
        }
      }
    };

    window.addEventListener('inventory-updated', handleInventoryUpdate);

    return () => {
      window.removeEventListener('inventory-updated', handleInventoryUpdate);
    };
  }, [inventory.ownedCards]);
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
      addGems(offlineRewards.gems);
      addMaterials(offlineRewards.materials);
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

      // Generate dynamic enemy team for the new stage
      const enemyCount = isBossStage ? 1 : (data.enemies || 3);
      const enemyTeam = isBossStage 
        ? [generateBossEnemy(newStageId, "campaign")]
        : generateEnemyTeam(newStageId, enemyCount, "campaign");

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
        enemyTeam: enemyTeam,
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

  const saveHighestStage = async (stage: number) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      // Immediate save with no debounce to prevent data loss
      const { error } = await supabase
        .from("player_stats")
        .upsert({
          user_id: user.id,
          highest_stage: stage,
        }, {
          onConflict: 'user_id'
        });
      
      if (error) {
        console.error("Error saving highest stage:", error);
      } else {
        console.log(`✅ Saved highest stage: ${stage}`);
        // Also save to localStorage as backup
        localStorage.setItem("battle_highest_stage", stage.toString());
      }
    }
  };

  const handleIdleRewards = (gemsEarned: number, expEarned: number, materialsEarned: any) => {
    addGems(gemsEarned);
    addMaterials(materialsEarned);
    
    // Add additional materials from battles
    addMaterials({
      "Enhancement Stones": Math.floor(Math.random() * 3 + 1),
      "Gold Coins": Math.floor(Math.random() * 200 + 100),
    });
  };

  const skipBattle = async (stage: Stage) => {
    if (playerTeam.length === 0) {
      toast.error("Select a team first!");
      return;
    }

    // Check if previous stage is cleared
    if (stage.id > 1) {
      const previousStage = stages.find(s => s.id === stage.id - 1);
      if (previousStage && !previousStage.cleared) {
        toast.error("Complete the previous stage first!");
        return;
      }
    }

    const enemyTeam = stage.enemyTeam || generateEnemyTeam(stage.id, stage.enemies, "campaign");
    const result = performTurnBasedBattle(playerTeam, enemyTeam);

    if (result.victory) {
      const stageRewards = stage.rewards;
      addGems(stageRewards.gems);
      addExpToPlayer(stageRewards.exp);
      
      const expPerCard = Math.floor(stageRewards.exp / playerTeam.length);
      playerTeam.forEach(card => {
        if (card.instanceId) {
          addExpToCard(card.instanceId, expPerCard);
        }
      });
      
      // Equipment drops
      const isBoss = stage.id % 10 === 0;
      const equipmentDrops = calculateEquipmentDrops(stage.id, isBoss ? "boss" : "campaign");
      if (isBoss) {
        const guaranteedDrop = getBossGuaranteedDrop(stage.id);
        equipmentDrops.push(guaranteedDrop);
      }
      
      setStages((prev) => prev.map((s) => (s.id === stage.id ? { ...s, cleared: true } : s)));
      
      // Update highest stage - save immediately
      if (stage.id > highestStage) {
        setHighestStage(stage.id);
        await saveHighestStage(stage.id);
        setCurrentStageProgress(stage.id);
      }
      
      addMaterials({
        "Enhancement Stones": Math.floor(Math.random() * 3 + 1),
        "Gold Coins": Math.floor(Math.random() * 200 + 100),
      });
      
      let successMsg = `⚡ Quick Victory! +${stageRewards.gems} gems, +${stageRewards.exp} EXP!`;
      if (equipmentDrops.length > 0) {
        successMsg += ` 🎁 Equipment: ${formatEquipmentDrops(equipmentDrops)}`;
      }
      toast.success(successMsg);
    } else {
      toast.error("💀 Defeat! Your team wasn't strong enough.");
    }
  };

  const startBattle = (stage: Stage) => {
    if (playerTeam.length === 0) {
      toast.error("Select a team first!");
      return;
    }

    // Check if previous stage is cleared
    if (stage.id > 1) {
      const previousStage = stages.find(s => s.id === stage.id - 1);
      if (previousStage && !previousStage.cleared) {
        toast.error("Complete the previous stage first!");
        return;
      }
    }

    setSelectedStage(stage);
    
    // Show cinematic battle intro
    setBattle({
      active: true,
      stage,
      playerHP: 100,
      enemyHP: 100,
      turn: 1,
      log: ["Battle starting..."],
    });

    // Wait for cinematic animation
    setTimeout(async () => {
      // Perform turn-based RPG battle
      const enemyTeam = stage.enemyTeam || generateEnemyTeam(stage.id, stage.enemies, "campaign");
      const result = performTurnBasedBattle(playerTeam, enemyTeam);

      // Equipment drops
      const isBoss = stage.id % 10 === 0;
      const equipmentDrops = calculateEquipmentDrops(stage.id, isBoss ? "boss" : "campaign");
      if (isBoss) {
        const guaranteedDrop = getBossGuaranteedDrop(stage.id);
        equipmentDrops.push(guaranteedDrop);
      }
      
      // Add materials
      const materials = {
        "Enhancement Stones": Math.floor(Math.random() * 3 + 1),
        "Gold Coins": Math.floor(Math.random() * 200 + 100),
      };

      if (result.victory) {
        // Victory - distribute rewards
        const stageRewards = stage.rewards;
        addGems(stageRewards.gems);
        
        // Add EXP to player
        addExpToPlayer(stageRewards.exp);
        
        // Distribute EXP equally to all team members using instanceId
        const expPerCard = Math.floor(stageRewards.exp / playerTeam.length);
        playerTeam.forEach(card => {
          if (card.instanceId) {
            addExpToCard(card.instanceId, expPerCard);
          }
        });
        
        addMaterials(materials);
        
        // Mark stage as cleared and update highest stage
        setStages((prev) =>
          prev.map((s) => (s.id === stage.id ? { ...s, cleared: true } : s))
        );
        
        // Update highest stage - save immediately
        if (stage.id > highestStage) {
          setHighestStage(stage.id);
          await saveHighestStage(stage.id);
          setCurrentStageProgress(stage.id);
        }
        
        // Show victory screen
        setVictoryRewards({
          gems: stageRewards.gems,
          exp: stageRewards.exp,
          materials: materials,
        });
        setShowVictoryScreen(true);
      } else {
        toast.error("💀 Defeat! Strengthen your team and try again.");
      }

      // Update battle with results
      setBattle({
        active: true,
        stage,
        playerHP: result.victory ? 75 : 0,
        enemyHP: result.victory ? 0 : 75,
        turn: 2,
        log: result.logs.map(l => `${l.attacker}: ${l.action}`),
      });

      if (!result.victory) {
        setTimeout(() => {
          setBattle({ active: false, stage: null, playerHP: 100, enemyHP: 100, turn: 1, log: [] });
          setSelectedStage(null);
        }, 4000);
      }
    }, 3000); // 3 second cinematic delay
  };

  const startBossBattle = (boss: Boss) => {
    if (playerTeam.length === 0) {
      toast.error("You need a team! Go to Team page to create one.");
      return;
    }

    if (playerTeam.length < 3) {
      toast.warning("Boss battles are tough! Consider adding more heroes to your team.");
    }

    // Show cinematic battle intro
    setBattle({
      active: true,
      stage: {
        id: parseInt(boss.id.replace('boss_', '')),
        name: boss.name,
        difficulty: boss.difficulty,
        enemies: 1,
        recommendedPower: boss.hp,
        rewards: boss.rewards,
        background: battleBg2,
        cleared: false,
        isBoss: true,
      },
      playerHP: 100,
      enemyHP: 100,
      turn: 1,
      log: ["Boss Battle starting..."],
    });

    // Wait for cinematic animation
    setTimeout(() => {
      // Create boss as a Character object
      const bossCharacter = generateBossEnemy(parseInt(boss.id.replace('boss_', '')), "boss");

      const result = performTurnBasedBattle(playerTeam, [bossCharacter]);

      if (result.victory) {
        // Victory - distribute rewards
        addGems(boss.rewards.gems);
        
        // Add EXP to player
        addExpToPlayer(boss.rewards.exp);
        
        // Distribute EXP equally to all team members
        const expPerCard = Math.floor(boss.rewards.exp / playerTeam.length);
        playerTeam.forEach(card => {
          if (card.instanceId) {
            addExpToCard(card.instanceId, expPerCard);
          }
        });
        
        // Add materials
        addMaterials(boss.rewards.materials);
        
        toast.success(`🏆 BOSS DEFEATED! +${boss.rewards.gems} gems, +${boss.rewards.exp} EXP!`);
      } else {
        toast.error("💀 Boss was too strong! Upgrade your team and try again.");
      }

      // Update battle with results
      setBattle({
        active: true,
        stage: {
          id: parseInt(boss.id.replace('boss_', '')),
          name: boss.name,
          difficulty: boss.difficulty,
          enemies: 1,
          recommendedPower: boss.hp,
          rewards: boss.rewards,
          background: battleBg2,
          cleared: result.victory,
          isBoss: true,
        },
        playerHP: result.victory ? 60 : 0,
        enemyHP: result.victory ? 0 : 80,
        turn: 2,
        log: result.logs.map(l => `${l.attacker}: ${l.action}`),
      });

      setTimeout(() => {
        setBattle({ active: false, stage: null, playerHP: 100, enemyHP: 100, turn: 1, log: [] });
      }, 4000);
    }, 3000);
  };

  const enterTowerFloor = (floor: TowerFloor) => {
    if (floor.floor > 1 && !towerFloors[floor.floor - 2].cleared) {
      toast.error("Clear previous floor first!");
      return;
    }
    
    // Show character selection modal
    setShowTowerCharacterSelect(true);
    setSelectedStage({
      id: floor.floor + 1000, // Offset to avoid collision
      name: `Tower Floor ${floor.floor}`,
      difficulty: floor.floor > 15 ? "Nightmare" : floor.floor > 10 ? "Hard" : "Normal",
      enemies: floor.enemies,
      recommendedPower: floor.difficulty * 1000,
      rewards: floor.rewards,
      background: battleBg1,
      cleared: floor.cleared,
      isTower: true,
      enemyTeam: generateEnemyTeam(floor.floor, floor.enemies, "tower"),
    });
  };

  const startTowerBattle = (character: Character) => {
    if (!selectedStage) return;
    
    setShowTowerCharacterSelect(false);
    setSelectedTowerCharacter(character);
    
    // Generate enemy for tower battle
    const floorNumber = selectedStage.id - 1000;
    const enemy = generateBossEnemy(floorNumber, "tower");
    
    setTowerEnemy(enemy);
    setShowTurnBasedBattle(true);
  };

  const handleTowerVictory = async () => {
    if (!selectedStage || !selectedTowerCharacter) return;
    
    const floorNumber = selectedStage.id - 1000;
    
    // Victory - distribute rewards
    addGems(selectedStage.rewards.gems);
    addExpToPlayer(selectedStage.rewards.exp);
    
    // Add EXP to the character used
    if (selectedTowerCharacter.instanceId) {
      addExpToCard(selectedTowerCharacter.instanceId, selectedStage.rewards.exp);
    }
    
    // Equipment drops for tower
    const equipmentDrops = calculateEquipmentDrops(floorNumber, "tower");
    
    // Mark floor as cleared
    setTowerFloors(prev => 
      prev.map(f => 
        f.floor === floorNumber 
          ? { ...f, cleared: true } 
          : f
      )
    );
    
    // Save tower progress to cloud
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: serverData } = await supabase
        .from("player_servers")
        .select("server_id")
        .eq("user_id", user.id)
        .order("last_login", { ascending: false })
        .limit(1)
        .maybeSingle();
      
      const serverId = serverData?.server_id;
      
      if (serverId) {
        await supabase
          .from("player_stats")
          .upsert({
            user_id: user.id,
            server_id: serverId,
            tower_floor: floorNumber,
          }, {
            onConflict: 'user_id,server_id'
          });
      }
    }
    
    // Add materials
    const materials = {
      "Enhancement Stones": Math.floor(Math.random() * 5 + 2),
      "Gold Coins": Math.floor(Math.random() * 300 + 200),
    };
    addMaterials(materials);
    
    let successMsg = `⭐ Floor ${floorNumber} Cleared! +${selectedStage.rewards.gems} gems, +${selectedStage.rewards.exp} EXP!`;
    if (equipmentDrops.length > 0) {
      successMsg += ` 🎁 ${formatEquipmentDrops(equipmentDrops)}`;
    }
    toast.success(successMsg);
    
    // Close battle and reset state
    setShowTurnBasedBattle(false);
    setSelectedStage(null);
    setSelectedTowerCharacter(null);
    setTowerEnemy(null);
  };

  const handleTowerDefeat = () => {
    toast.error("💀 Your hero wasn't strong enough! Train more and try again.");
    setShowTurnBasedBattle(false);
    setSelectedStage(null);
    setSelectedTowerCharacter(null);
    setTowerEnemy(null);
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

            {/* Battle Arena with Cinematic Animation */}
            <div className="grid grid-cols-2 gap-8 mb-8 max-w-6xl mx-auto relative">
              {/* Player Side - Slides in from left */}
              <Card className={`p-4 gradient-card transition-all duration-1000 ${
                battle.turn === 1 ? "translate-x-[-200%] opacity-0" : "translate-x-0 opacity-100"
              }`}>
                <div className="text-center mb-3">
                  <h3 className="text-lg font-bold text-primary mb-2">
                    {battle.stage?.isTower ? "Your Hero" : "Your Team"}
                  </h3>
                  {battle.turn === 1 && (
                    <p className="text-sm text-muted-foreground">
                      {battle.stage?.isTower && selectedTowerCharacter 
                        ? selectedTowerCharacter.name
                        : `${playerTeam.length} Heroes`}
                    </p>
                  )}
                  {battle.turn > 1 && (
                    <>
                      <div className="mb-2 flex items-center justify-center gap-2">
                        <Zap className="w-6 h-6 text-amber-500" />
                        <span className="text-3xl font-bold animate-pulse">
                          {battle.stage?.isTower && selectedTowerCharacter
                            ? selectedTowerCharacter.power
                            : playerTeam.reduce((sum, char) => sum + char.power, 0)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">Total Power</p>
                    </>
                  )}
                </div>
                {battle.stage?.isTower && selectedTowerCharacter ? (
                  <div className="flex justify-center">
                    <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-primary/50">
                      <img 
                        src={selectedTowerCharacter.image} 
                        alt={selectedTowerCharacter.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                ) : playerTeam.length > 0 && (
                  <BattleFormation 
                    team={playerTeam} 
                    isPlayer={true}
                  />
                )}
              </Card>

              {/* VS indicator appears after teams slide in */}
              {battle.turn > 1 && (
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
                  <div className="bg-gradient-to-r from-primary to-secondary text-white text-4xl font-bold px-8 py-4 rounded-full shadow-2xl animate-scale-in">
                    VS
                  </div>
                </div>
              )}

              {/* Enemy Side - Slides in from right */}
              <Card className={`p-4 gradient-card transition-all duration-1000 ${
                battle.turn === 1 ? "translate-x-[200%] opacity-0" : "translate-x-0 opacity-100"
              }`}>
                <div className="text-center mb-3">
                  <h3 className="text-lg font-bold text-destructive mb-2">
                    {battle.stage?.isBoss ? "Boss" : "Enemy Forces"}
                  </h3>
                  {battle.turn === 1 && battle.stage?.isBoss && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-center gap-2 text-sm">
                        <Heart className="w-4 h-4 text-red-500" />
                        <span>HP: {battle.stage.recommendedPower.toLocaleString()}</span>
                      </div>
                    </div>
                  )}
                  {battle.turn === 1 && !battle.stage?.isBoss && battle.stage?.enemyTeam && (
                    <p className="text-sm text-muted-foreground">{battle.stage.enemyTeam.length} Enemies</p>
                  )}
                  {battle.turn > 1 && battle.stage?.enemyTeam && (
                    <>
                      <div className="mb-2 flex items-center justify-center gap-2">
                        <Skull className="w-6 h-6 text-destructive" />
                        <span className="text-3xl font-bold animate-pulse">
                          {battle.stage.enemyTeam.reduce((sum: number, char: any) => sum + (char.power || 1000), 0)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">Total Power</p>
                    </>
                  )}
                </div>
                {battle.stage?.enemyTeam && battle.stage.enemyTeam.length > 0 && (
                  <EnemyFormation enemies={battle.stage.enemyTeam} />
                )}
              </Card>
            </div>

            {/* Actions */}
            {/* Battle result shown automatically - no manual actions needed */}
            <Card className="p-6 gradient-card max-w-4xl mx-auto mb-6">
              <div className="text-center space-y-4">
                <h3 className="text-2xl font-bold">
                  {battle.playerHP > 0 ? "⭐ VICTORY!" : "💀 DEFEAT"}
                </h3>
                <p className="text-muted-foreground">
                  Battle decided by team power comparison
                </p>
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
      
      {showVictoryScreen && victoryRewards && (
        <VictoryScreen
          rewards={victoryRewards}
          isBoss={selectedStage?.isBoss}
          onContinue={() => {
            setShowVictoryScreen(false);
            setVictoryRewards(null);
            setBattle({ active: false, stage: null, playerHP: 100, enemyHP: 100, turn: 1, log: [] });
            setSelectedStage(null);
          }}
        />
      )}
      
      {showTowerCharacterSelect && (
        <TowerCharacterSelect
          open={showTowerCharacterSelect}
          onClose={() => {
            setShowTowerCharacterSelect(false);
            setSelectedStage(null);
          }}
          characters={inventory.ownedCards}
          onSelect={startTowerBattle}
        />
      )}

      {/* Turn-Based Battle Modal for Tower */}
      {showTurnBasedBattle && selectedTowerCharacter && towerEnemy && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-4xl w-full">
            <div className="text-center mb-6">
              <h2 className="text-3xl font-bold gradient-primary bg-clip-text text-transparent">
                Tower Floor {selectedStage?.id ? selectedStage.id - 1000 : 1}
              </h2>
              <p className="text-muted-foreground">Turn-Based Combat</p>
            </div>
            <TurnBasedBattle
              playerCharacter={selectedTowerCharacter}
              enemyCharacter={towerEnemy}
              onVictory={handleTowerVictory}
              onDefeat={handleTowerDefeat}
            />
          </div>
        </div>
      )}
      
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold mb-2 gradient-primary bg-clip-text text-transparent">
            Battle System
          </h1>
          <p className="text-muted-foreground mb-4">
            Conquer stages, defeat bosses, and climb the tower
          </p>
          <div className="flex items-center justify-center gap-6">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-primary" />
              <span className="font-bold">
                Level {inventory.playerLevel}
              </span>
            </div>
            <div className="flex-1 max-w-xs">
              <div className="text-xs text-muted-foreground mb-1">
                EXP: {inventory.playerExp} / {inventory.playerExpToNextLevel}
              </div>
              <Progress 
                value={(inventory.playerExp / inventory.playerExpToNextLevel) * 100} 
                className="h-2"
              />
            </div>
            <div className="flex items-center gap-2">
              <Gem className="w-5 h-5 text-accent" />
              <span className="font-bold text-accent">{inventory.gems} Gems</span>
            </div>
            <div className="flex items-center gap-2">
              <Box className="w-5 h-5 text-green-500" />
              <span className="font-bold text-green-500">{inventory.materials["Gold Coins"]} Gold</span>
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
                {/* Chapter Progress */}
                <Card className="mb-6 p-6 bg-gradient-to-r from-primary/10 to-accent/10 border-primary/30">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl font-bold gradient-primary bg-clip-text text-transparent">
                      {getChapterByStage(highestStage + 1)?.name || chapters[0].name}
                    </h3>
                    <Badge variant="outline" className="text-sm">
                      Chapter {getChapterByStage(highestStage + 1)?.id || 1} / 10
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    {getChapterByStage(highestStage + 1)?.description || chapters[0].description}
                  </p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span>Progress</span>
                      <span className="font-bold">Stage {highestStage} / {getChapterByStage(highestStage + 1)?.endStage || 10}</span>
                    </div>
                    <Progress 
                      value={((highestStage - (getChapterByStage(highestStage + 1)?.startStage || 1) + 1) / 
                              ((getChapterByStage(highestStage + 1)?.endStage || 10) - (getChapterByStage(highestStage + 1)?.startStage || 1) + 1)) * 100} 
                      className="h-3"
                    />
                  </div>
                </Card>
                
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
                      className={`overflow-hidden hover:scale-105 transition-transform ${
                        stage.isBoss 
                          ? "border-4 border-destructive bg-gradient-to-br from-destructive/20 to-background animate-pulse" 
                          : "gradient-card"
                      }`}
                    >
                      <div 
                        className="h-24 bg-cover bg-center relative cursor-pointer"
                        style={{ backgroundImage: `url(${stage.background})` }}
                        onClick={() => startBattle(stage)}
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
                        <div className="flex justify-between text-xs mb-2">
                          <span className={stage.isBoss ? "text-accent font-bold" : ""}>
                            <Trophy className="w-3 h-3 inline" /> {stage.rewards.gems}
                          </span>
                          <span className={stage.isBoss ? "text-accent font-bold" : ""}>
                            <Star className="w-3 h-3 inline" /> {stage.rewards.exp}
                          </span>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button
                            onClick={() => startBattle(stage)}
                            className="anime-button flex-1 text-xs py-2"
                            disabled={playerTeam.length === 0}
                          >
                            <Swords className="w-3 h-3 mr-1" />
                            Battle
                          </Button>
                          <Button
                            onClick={() => skipBattle(stage)}
                            variant="outline"
                            className="flex-1 text-xs py-2"
                            disabled={playerTeam.length === 0}
                          >
                            <Zap className="w-3 h-3 mr-1" />
                            Skip
                          </Button>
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
          
          <div className="grid grid-cols-1 gap-6">
            <IdleBattlePanel 
              currentStage={currentStageProgress}
              highestStage={highestStage}
              onRewardsEarned={handleIdleRewards}
            />
            <LevelRewardsPanel />
            <MilestonesPanel />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Battle;
