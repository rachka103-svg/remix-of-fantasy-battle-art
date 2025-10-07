import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Settings, Trash2, RotateCcw, Database } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export const DebugMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleResetProgress = async () => {
    if (!confirm("Are you sure you want to reset all progress? This cannot be undone.")) {
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Not logged in");
        return;
      }

      const selectedServerId = localStorage.getItem(`selected_server_${user.id}`);
      if (!selectedServerId) {
        toast.error("No server selected");
        return;
      }

      // Reset player stats
      await supabase
        .from("player_stats")
        .update({
          player_level: 1,
          player_exp: 0,
          total_gems: 500,
          highest_stage: 1,
          tower_floor: 0,
          pvp_rating: 1000,
          pvp_wins: 0,
          pvp_losses: 0,
        })
        .eq("user_id", user.id)
        .eq("server_id", selectedServerId);

      // Clear game progress
      await supabase
        .from("game_progress")
        .delete()
        .eq("user_id", user.id)
        .eq("server_id", selectedServerId);

      toast.success("Progress reset successfully! Refresh the page.");
    } catch (error) {
      console.error("Reset failed:", error);
      toast.error("Failed to reset progress");
    } finally {
      setLoading(false);
    }
  };

  const handleWipeAllData = async () => {
    if (!confirm("⚠️ DANGER: This will delete ALL your data including cards! Are you absolutely sure?")) {
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Not logged in");
        return;
      }

      const selectedServerId = localStorage.getItem(`selected_server_${user.id}`);
      if (!selectedServerId) {
        toast.error("No server selected");
        return;
      }

      // Delete all data
      await Promise.all([
        supabase.from("card_inventory").delete().eq("user_id", user.id).eq("server_id", selectedServerId),
        supabase.from("player_stats").delete().eq("user_id", user.id).eq("server_id", selectedServerId),
        supabase.from("game_progress").delete().eq("user_id", user.id).eq("server_id", selectedServerId),
        supabase.from("milestones").delete().eq("user_id", user.id).eq("server_id", selectedServerId),
        supabase.from("character_evolutions").delete().eq("user_id", user.id).eq("server_id", selectedServerId),
      ]);

      // Clear local storage
      localStorage.removeItem(`fantasy_battle_inventory_${user.id}`);

      toast.success("All data wiped! Refresh the page to start fresh.");
    } catch (error) {
      console.error("Wipe failed:", error);
      toast.error("Failed to wipe data");
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Not logged in");
        return;
      }

      const selectedServerId = localStorage.getItem(`selected_server_${user.id}`);
      if (!selectedServerId) {
        toast.error("No server selected");
        return;
      }

      const [stats, cards, progress] = await Promise.all([
        supabase.from("player_stats").select("*").eq("user_id", user.id).eq("server_id", selectedServerId),
        supabase.from("card_inventory").select("*").eq("user_id", user.id).eq("server_id", selectedServerId),
        supabase.from("game_progress").select("*").eq("user_id", user.id).eq("server_id", selectedServerId),
      ]);

      const exportData = {
        timestamp: new Date().toISOString(),
        stats: stats.data,
        cards: cards.data,
        progress: progress.data,
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `battle-heroines-save-${Date.now()}.json`;
      a.click();

      toast.success("Data exported successfully!");
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Failed to export data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="fixed bottom-4 left-4 z-50 opacity-30 hover:opacity-100">
          <Settings className="w-5 h-5" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Developer Debug Menu
          </DialogTitle>
          <DialogDescription>
            Debug tools for testing and development
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Badge variant="outline" className="w-full justify-center">
            ⚠️ Developer Tools Only
          </Badge>

          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={handleExportData}
            disabled={loading}
          >
            <Database className="w-4 h-4 mr-2" />
            Export Save Data
          </Button>

          <Button
            variant="outline"
            className="w-full justify-start text-orange-500 hover:text-orange-600"
            onClick={handleResetProgress}
            disabled={loading}
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset Progress (Keep Cards)
          </Button>

          <Button
            variant="destructive"
            className="w-full justify-start"
            onClick={handleWipeAllData}
            disabled={loading}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Wipe All Data (Danger!)
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
