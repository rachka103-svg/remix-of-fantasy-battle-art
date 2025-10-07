import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { GameLoadingScreen } from "@/components/GameLoadingScreen";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const syncPlayerData = async () => {
      if (!user || syncing) return;

      setSyncing(true);
      try {
        // Check and sync player stats
        const { data: stats, error } = await supabase
          .from("player_stats")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (error && error.code !== "PGRST116") {
          console.error("Error loading player stats:", error);
          toast.error("Failed to load player data");
          return;
        }

        // Create initial stats if not exists
        if (!stats) {
          const { error: insertError } = await supabase
            .from("player_stats")
            .insert({
              user_id: user.id,
              level: 1,
              experience: 0,
              gems: 500,
              highest_stage: 1,
              tower_floor: 1,
              pvp_rating: 1000,
              pvp_wins: 0,
              pvp_losses: 0,
            });

          if (insertError) {
            console.error("Error creating player stats:", insertError);
            toast.error("Failed to initialize player data");
          } else {
            toast.success("Welcome! Your adventure begins now!");
          }
        }

        // Verify card inventory integrity
        const { data: cards, error: cardsError } = await supabase
          .from("card_inventory")
          .select("*")
          .eq("user_id", user.id);

        if (cardsError) {
          console.error("Error loading card inventory:", cardsError);
        } else {
          console.log(`✅ Synced: ${cards.length} cards loaded`);
        }

        // Check for any missing instance_ids
        const cardsWithoutInstance = cards?.filter(c => !c.instance_id) || [];
        if (cardsWithoutInstance.length > 0) {
          toast.warning(`Found ${cardsWithoutInstance.length} cards with sync issues. Auto-fixing...`);
          
          // Fix cards with missing instance_ids
          for (const card of cardsWithoutInstance) {
            const newInstanceId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            await supabase
              .from("card_inventory")
              .update({ instance_id: newInstanceId })
              .eq("id", card.id);
          }
          
          toast.success("Card sync issues resolved!");
        }

      } catch (error) {
        console.error("Sync error:", error);
        toast.error("Error syncing player data");
      } finally {
        setSyncing(false);
      }
    };

    syncPlayerData();
  }, [user]);

  // Show loading screen while checking auth
  if (loading || syncing) {
    return <GameLoadingScreen onLoadComplete={() => {}} />;
  }

  // Redirect to auth if not logged in
  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Render protected content
  return <>{children}</>;
};
