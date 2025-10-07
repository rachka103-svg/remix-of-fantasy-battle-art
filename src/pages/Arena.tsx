import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Swords, Trophy, Target, Shield } from "lucide-react";
import { Character } from "@/types/character";
import { BattleCharacter } from "@/types/battle";
import { performTurnBasedBattle } from "@/utils/battleEngine";
import { historicalCharacters } from "@/data/historicalCharacters";
import { usePlayerInventory } from "@/hooks/usePlayerInventory";
import Navigation from "@/components/Navigation";


const Arena = () => {
  const [playerTeam, setPlayerTeam] = useState<Character[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [pvpRating, setPvpRating] = useState(1000);
  const [wins, setWins] = useState(0);
  const [losses, setLosses] = useState(0);
  const { toast } = useToast();
  const { addExpToPlayer, addExpToCard } = usePlayerInventory();

  useEffect(() => {
    loadPlayerStats();
    loadPlayerTeam();
  }, []);

  const loadPlayerTeam = () => {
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
  };

  const loadPlayerStats = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: stats } = await supabase
        .from("player_stats")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (stats) {
        setPvpRating(stats.pvp_rating);
        setWins(stats.pvp_wins);
        setLosses(stats.pvp_losses);
      } else {
        // Create initial stats
        await supabase.from("player_stats").insert({
          user_id: user.id,
          pvp_rating: 1000,
        });
      }
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const findMatch = async () => {
    setIsSearching(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Check if player has a team
      if (playerTeam.length === 0) {
        toast({
          title: "No Team",
          description: "Please set up your team first!",
          variant: "destructive",
        });
        setIsSearching(false);
        return;
      }

      // Fetch bot users from database
      const { data: botUsers, error: botError } = await supabase
        .from("bot_users")
        .select("*")
        .eq("is_active", true);

      if (botError) throw botError;

      if (!botUsers || botUsers.length === 0) {
        toast({
          title: "No Opponents",
          description: "No bot opponents available",
          variant: "destructive",
        });
        setIsSearching(false);
        return;
      }

      // Select a bot with similar rating (±200)
      const matchingBots = botUsers.filter(
        bot => Math.abs(bot.bot_rating - pvpRating) <= 300
      );
      const selectedBot = matchingBots.length > 0
        ? matchingBots[Math.floor(Math.random() * matchingBots.length)]
        : botUsers[Math.floor(Math.random() * botUsers.length)];

      // Parse bot team composition
      const botTeamData = selectedBot.team_composition as Array<{
        id: string;
        level: number;
        power: number;
      }>;

      // Convert bot team data to Character objects
      const botTeam = botTeamData.map(botChar => {
        const baseChar = historicalCharacters.find(c => c.id === botChar.id);
        if (!baseChar) return null;

        // Scale stats based on bot's power level
        const scaleFactor = botChar.power / 1000;
        return {
          ...baseChar,
          stats: {
            ...baseChar.stats,
            hp: Math.floor(baseChar.stats.hp * scaleFactor),
            attack: Math.floor(baseChar.stats.attack * scaleFactor),
            defense: Math.floor(baseChar.stats.defense * scaleFactor),
          },
        };
      }).filter(Boolean) as Character[];

      toast({
        title: "Opponent Found!",
        description: `Facing ${selectedBot.bot_name} (Rating: ${selectedBot.bot_rating})`,
      });

      // Start cinematic battle simulation
      simulateCinematicBattle(playerTeam.slice(0, 3), botTeam, user.id, selectedBot.bot_name);
    } catch (error) {
      console.error("Arena error:", error);
      toast({
        title: "Error",
        description: "Failed to start arena match",
        variant: "destructive",
      });
      setIsSearching(false);
    }
  };

  const simulateCinematicBattle = async (
    playerBattleTeam: Character[],
    opponentTeam: Character[],
    userId: string,
    opponentName?: string
  ) => {
    const opponentNames = opponentTeam.map(c => c.name).join(", ");
    
    toast({
      title: "Battle Starting!",
      description: `${opponentName || "Opponent"}'s Team: ${opponentNames}`,
    });

    // Brief delay for teams to appear
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Perform turn-based battle
    const { victory } = performTurnBasedBattle(playerBattleTeam, opponentTeam);

    const ratingChange = victory ? 15 : -10;
    const newRating = Math.max(0, pvpRating + ratingChange);

    // Update stats
    await supabase
      .from("player_stats")
      .update({
        pvp_rating: newRating,
        pvp_wins: victory ? wins + 1 : wins,
        pvp_losses: victory ? losses : losses + 1,
      })
      .eq("user_id", userId);

    setPvpRating(newRating);
    if (victory) {
      setWins(wins + 1);
      
      // Award EXP for victory
      const expReward = 50 + Math.floor(pvpRating / 100) * 10;
      addExpToPlayer(expReward);
      
      // Distribute EXP to team cards
      const expPerCard = Math.floor(expReward / playerTeam.length);
      playerTeam.forEach(card => {
        if (card.instanceId) {
          addExpToCard(card.instanceId, expPerCard);
        }
      });
    } else {
      setLosses(losses + 1);
    }

    toast({
      title: victory ? "Victory!" : "Defeat",
      description: victory
        ? `You won! Rating: ${newRating} (+${ratingChange})`
        : `You lost. Rating: ${newRating} (${ratingChange})`,
      variant: victory ? "default" : "destructive",
    });

    setIsSearching(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto p-6 pt-20">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              PVP Arena
            </h1>
            <p className="text-muted-foreground">Battle against other players and climb the ranks!</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-6 text-center">
              <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
              <p className="text-2xl font-bold">{pvpRating}</p>
              <p className="text-sm text-muted-foreground">Rating</p>
            </Card>

            <Card className="p-6 text-center">
              <Target className="w-8 h-8 mx-auto mb-2 text-green-500" />
              <p className="text-2xl font-bold">{wins}</p>
              <p className="text-sm text-muted-foreground">Wins</p>
            </Card>

            <Card className="p-6 text-center">
              <Shield className="w-8 h-8 mx-auto mb-2 text-red-500" />
              <p className="text-2xl font-bold">{losses}</p>
              <p className="text-sm text-muted-foreground">Losses</p>
            </Card>
          </div>

          <Card className="p-8">
            <div className="text-center space-y-6">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold">Ready for Battle?</h2>
                <p className="text-muted-foreground">
                  Compete against opponents of similar skill level
                </p>
              </div>

              <div className="bg-card p-4 rounded-lg inline-block">
                <div className="flex items-center gap-2">
                  <Swords className="w-5 h-5 text-primary" />
                  <span className="font-semibold">Ranked Match</span>
                  <Badge variant="outline">Best of 1</Badge>
                </div>
              </div>

              <Button
                size="lg"
                onClick={findMatch}
                disabled={isSearching}
                className="w-full max-w-md"
              >
                {isSearching ? "Finding Opponent..." : "Find Match"}
              </Button>

              <div className="text-sm text-muted-foreground">
                <p>Win Rate: {wins + losses > 0 ? Math.round((wins / (wins + losses)) * 100) : 0}%</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4">Arena Rewards</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-card rounded-lg">
                <span>Reach 1200 Rating</span>
                <Badge>100 Gems</Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-card rounded-lg">
                <span>Reach 1500 Rating</span>
                <Badge>250 Gems</Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-card rounded-lg">
                <span>Reach 2000 Rating</span>
                <Badge>500 Gems</Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-card rounded-lg">
                <span>10 Win Streak</span>
                <Badge>300 Gems</Badge>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Arena;
