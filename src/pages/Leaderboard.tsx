import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Trophy, Crown, Medal, Award } from "lucide-react";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";

interface LeaderboardEntry {
  user_id: string;
  username: string;
  pvp_rating: number;
  pvp_wins: number;
  total_power: number;
  highest_stage: number;
}

type RankingCategory = "pvp_rating" | "total_power" | "highest_stage" | "boss_raid" | "tower";

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<RankingCategory>("pvp_rating");

  useEffect(() => {
    loadLeaderboard();
  }, [category]);

  const loadLeaderboard = async () => {
    try {
      const { data } = await supabase
        .from("player_stats")
        .select(`
          user_id,
          pvp_rating,
          pvp_wins,
          total_power,
          highest_stage
        `)
        .order(category, { ascending: false })
        .limit(100);

      if (data) {
        // Fetch usernames
        const entriesWithUsernames = await Promise.all(
          data.map(async (entry) => {
            const { data: profile } = await supabase
              .from("profiles")
              .select("username")
              .eq("user_id", entry.user_id)
              .maybeSingle();

            return {
              ...entry,
              username: profile?.username || "Anonymous",
            };
          })
        );

        setLeaderboard(entriesWithUsernames as LeaderboardEntry[]);
      }
    } catch (error) {
      console.error("Error loading leaderboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Award className="w-6 h-6 text-amber-700" />;
    return <Trophy className="w-5 h-5 text-muted-foreground" />;
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <Badge className="bg-yellow-500">1st</Badge>;
    if (rank === 2) return <Badge className="bg-gray-400">2nd</Badge>;
    if (rank === 3) return <Badge className="bg-amber-700">3rd</Badge>;
    return <Badge variant="outline">#{rank}</Badge>;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto p-6 pt-20">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Global Leaderboard
            </h1>
            
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                variant={category === "pvp_rating" ? "default" : "outline"}
                onClick={() => setCategory("pvp_rating")}
              >
                PVP Rating
              </Button>
              <Button
                variant={category === "total_power" ? "default" : "outline"}
                onClick={() => setCategory("total_power")}
              >
                Total Power
              </Button>
              <Button
                variant={category === "highest_stage" ? "default" : "outline"}
                onClick={() => setCategory("highest_stage")}
              >
                Campaign Stage
              </Button>
              <Button
                variant={category === "boss_raid" ? "default" : "outline"}
                onClick={() => setCategory("boss_raid")}
              >
                Boss Raid
              </Button>
              <Button
                variant={category === "tower" ? "default" : "outline"}
                onClick={() => setCategory("tower")}
              >
                Tower
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading leaderboard...</p>
            </div>
          ) : (
            <Card className="overflow-hidden">
              <div className="divide-y">
                {leaderboard.map((entry, index) => {
                  const rank = index + 1;
                  const isTopThree = rank <= 3;

                  return (
                    <div
                      key={entry.user_id}
                      className={`p-4 flex items-center gap-4 hover:bg-accent/50 transition-colors ${
                        isTopThree ? "bg-accent/30" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-[100px]">
                        {getRankIcon(rank)}
                        {getRankBadge(rank)}
                      </div>

                      <div className="flex-1">
                        <p className="font-semibold text-lg">{entry.username}</p>
                        <div className="flex gap-4 text-sm text-muted-foreground mt-1">
                          <span>Rating: {entry.pvp_rating}</span>
                          <span>•</span>
                          <span>Wins: {entry.pvp_wins}</span>
                          <span>•</span>
                          <span>Power: {entry.total_power}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <Badge variant="secondary">Stage {entry.highest_stage}</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4">Season Rewards</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-card rounded-lg">
                <div className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-yellow-500" />
                  <span>Top 1</span>
                </div>
                <Badge>5000 Gems + Exclusive Avatar</Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-card rounded-lg">
                <div className="flex items-center gap-2">
                  <Medal className="w-5 h-5 text-gray-400" />
                  <span>Top 2-10</span>
                </div>
                <Badge>2000 Gems</Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-card rounded-lg">
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-700" />
                  <span>Top 11-50</span>
                </div>
                <Badge>1000 Gems</Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-card rounded-lg">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  <span>Top 51-100</span>
                </div>
                <Badge>500 Gems</Badge>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
