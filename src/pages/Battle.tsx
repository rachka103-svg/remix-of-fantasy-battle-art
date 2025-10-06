import { useState } from "react";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Swords, Shield, Zap, Heart, Trophy, Star } from "lucide-react";
import { toast } from "sonner";
import battleBg1 from "@/assets/battle-bg-1.jpg";
import battleBg2 from "@/assets/battle-bg-2.jpg";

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
}

const stages: Stage[] = [
  { id: 1, name: "Mystic Forest", difficulty: "Easy", enemies: 3, recommendedPower: 5000, rewards: { gems: 50, exp: 100 }, background: battleBg1 },
  { id: 2, name: "Ancient Ruins", difficulty: "Easy", enemies: 3, recommendedPower: 7000, rewards: { gems: 60, exp: 120 }, background: battleBg2 },
  { id: 3, name: "Crystal Caverns", difficulty: "Normal", enemies: 4, recommendedPower: 10000, rewards: { gems: 80, exp: 150 }, background: battleBg1 },
  { id: 4, name: "Shadow Temple", difficulty: "Normal", enemies: 4, recommendedPower: 12000, rewards: { gems: 100, exp: 180 }, background: battleBg2 },
  { id: 5, name: "Volcanic Peak", difficulty: "Hard", enemies: 5, recommendedPower: 15000, rewards: { gems: 150, exp: 250 }, background: battleBg1 },
  { id: 6, name: "Frozen Citadel", difficulty: "Hard", enemies: 5, recommendedPower: 18000, rewards: { gems: 180, exp: 300 }, background: battleBg2 },
  { id: 7, name: "Sky Palace", difficulty: "Expert", enemies: 5, recommendedPower: 22000, rewards: { gems: 250, exp: 400 }, background: battleBg1 },
  { id: 8, name: "Abyssal Depths", difficulty: "Expert", enemies: 6, recommendedPower: 26000, rewards: { gems: 300, exp: 500 }, background: battleBg2 },
  { id: 9, name: "Celestial Arena", difficulty: "Nightmare", enemies: 6, recommendedPower: 32000, rewards: { gems: 400, exp: 700 }, background: battleBg1 },
  { id: 10, name: "Void Dimension", difficulty: "Nightmare", enemies: 7, recommendedPower: 40000, rewards: { gems: 500, exp: 1000 }, background: battleBg2 },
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
  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);
  const [battle, setBattle] = useState<BattleState>({
    active: false,
    stage: null,
    playerHP: 100,
    enemyHP: 100,
    turn: 1,
    log: [],
  });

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
      toast.success(`Victory! +${battle.stage?.rewards.gems} gems, +${battle.stage?.rewards.exp} EXP`);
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
            <div className="grid grid-cols-2 gap-8 mb-8 max-w-4xl mx-auto">
              {/* Player Side */}
              <Card className="p-6 gradient-card">
                <div className="text-center mb-4">
                  <h3 className="text-xl font-bold text-primary mb-2">Your Team</h3>
                  <Progress value={battle.playerHP} className="h-4 mb-2" />
                  <div className="flex items-center justify-center gap-2 text-lg font-bold">
                    <Heart className="w-5 h-5 text-red-500" />
                    {battle.playerHP.toFixed(0)}%
                  </div>
                </div>
                <div className="flex justify-center">
                  <Shield className="w-32 h-32 text-primary animate-pulse" />
                </div>
              </Card>

              {/* Enemy Side */}
              <Card className="p-6 gradient-card">
                <div className="text-center mb-4">
                  <h3 className="text-xl font-bold text-destructive mb-2">Enemy</h3>
                  <Progress value={battle.enemyHP} className="h-4 mb-2" />
                  <div className="flex items-center justify-center gap-2 text-lg font-bold">
                    <Heart className="w-5 h-5 text-red-500" />
                    {battle.enemyHP.toFixed(0)}%
                  </div>
                </div>
                <div className="flex justify-center">
                  <Swords className="w-32 h-32 text-destructive animate-pulse" />
                </div>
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
      
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 gradient-primary bg-clip-text text-transparent">
            Battle Stages
          </h1>
          <p className="text-muted-foreground">
            Test your team's strength across challenging stages
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stages.map((stage) => (
            <Card 
              key={stage.id} 
              className="overflow-hidden hover:scale-105 transition-transform cursor-pointer gradient-card"
              onClick={() => startBattle(stage)}
            >
              <div 
                className="h-32 bg-cover bg-center relative"
                style={{ backgroundImage: `url(${stage.background})` }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute bottom-2 left-2 right-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-lg text-white">{stage.name}</h3>
                    <Badge className={difficultyColors[stage.difficulty]}>
                      {stage.difficulty}
                    </Badge>
                  </div>
                </div>
              </div>
              
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Stage {stage.id}</span>
                  <span className="flex items-center gap-1 text-primary font-bold">
                    <Swords className="w-4 h-4" />
                    {stage.enemies} Enemies
                  </span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Recommended:</span>
                  <span className="font-bold text-primary">{stage.recommendedPower.toLocaleString()} PWR</span>
                </div>
                
                <div className="pt-3 border-t border-border">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1">
                      <Trophy className="w-4 h-4 text-amber-500" />
                      <span>{stage.rewards.gems} Gems</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-blue-500" />
                      <span>{stage.rewards.exp} EXP</span>
                    </div>
                  </div>
                </div>

                <Button variant="hero" className="w-full">
                  <Swords className="w-4 h-4 mr-2" />
                  Enter Battle
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Battle;
