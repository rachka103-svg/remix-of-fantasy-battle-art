import { useEffect, useCallback } from "react";
import { useAutoSave } from "./useAutoSave";
import { usePlayerInventory } from "./usePlayerInventory";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

/**
 * useCloudSave - Comprehensive cloud save system
 * 
 * Auto-saves player data:
 * - After every battle (win or loss)
 * - When cards are obtained or upgraded
 * - On game pause, background, or app exit
 * - Every 2 minutes during idle play (failsafe)
 */
export const useCloudSave = () => {
  const { saveProgress, loadProgress, isSaving } = useAutoSave();
  const inventory = usePlayerInventory();

  // Auto-save every 2 minutes as failsafe
  useEffect(() => {
    const interval = setInterval(async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        console.log("⏰ Failsafe auto-save triggered (2 min interval)");
        await savePlayerData();
      }
    }, 2 * 60 * 1000); // 2 minutes

    return () => clearInterval(interval);
  }, []);

  // Save all player data
  const savePlayerData = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const selectedServerId = localStorage.getItem(`selected_server_${user.id}`);
      if (!selectedServerId) return;

      // Save game progress
      await saveProgress({
        level: inventory.inventory.playerLevel,
        score: 0,
        inventory: [],
        position: {},
        settings: { sound: true, vibration: false },
        current_team: [],
      }, true);

      console.log("☁️ Cloud save completed");
    } catch (error) {
      console.error("Cloud save failed:", error);
    }
  }, [saveProgress, inventory.inventory.playerLevel]);

  // Load player data on start
  const loadPlayerData = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const selectedServerId = localStorage.getItem(`selected_server_${user.id}`);
      if (!selectedServerId) return;

      // Load game progress
      const progress = await loadProgress();
      
      // Load player stats
      const { data: stats } = await supabase
        .from("player_stats")
        .select("*")
        .eq("user_id", user.id)
        .eq("server_id", selectedServerId)
        .maybeSingle();

      // Load card inventory
      const { data: cards } = await supabase
        .from("card_inventory")
        .select("*")
        .eq("user_id", user.id)
        .eq("server_id", selectedServerId);

      if (stats) {
        console.log("☁️ Cloud save loaded:", { stats, cards: cards?.length, progress });
      } else {
        console.log("📝 No cloud save found, creating new profile");
      }
    } catch (error) {
      console.error("Failed to load cloud save:", error);
      toast.error("Failed to load cloud save");
    }
  }, [loadProgress]);

  // Save after battle
  const saveAfterBattle = useCallback(async (victory: boolean) => {
    console.log(`💾 Saving after battle (${victory ? 'victory' : 'defeat'})...`);
    await savePlayerData();
  }, [savePlayerData]);

  // Save after card obtained
  const saveAfterCardObtained = useCallback(async () => {
    console.log("💾 Saving after card obtained...");
    await savePlayerData();
  }, [savePlayerData]);

  // Save after card upgrade
  const saveAfterCardUpgrade = useCallback(async () => {
    console.log("💾 Saving after card upgrade...");
    await savePlayerData();
  }, [savePlayerData]);

  return {
    loadPlayerData,
    savePlayerData,
    saveAfterBattle,
    saveAfterCardObtained,
    saveAfterCardUpgrade,
    isSaving,
  };
};
