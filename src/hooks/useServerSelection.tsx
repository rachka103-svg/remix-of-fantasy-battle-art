import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Server {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  max_players: number | null;
}

export const useServerSelection = (userId: string | undefined) => {
  const [selectedServerId, setSelectedServerId] = useState<string | null>(null);
  const [servers, setServers] = useState<Server[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    loadServerData();
  }, [userId]);

  const loadServerData = async () => {
    if (!userId) return;

    try {
      // Load available servers
      const { data: serversList, error: serversError } = await supabase
        .from("servers")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: true });

      if (serversError) throw serversError;
      setServers(serversList || []);

      // Check for saved server selection
      const saved = localStorage.getItem(`selected_server_${userId}`);
      if (saved) {
        setSelectedServerId(saved);
        setLoading(false);
        return;
      }

      // Check player's last used server
      const { data: playerServers, error: psError } = await supabase
        .from("player_servers")
        .select("server_id, last_login")
        .eq("user_id", userId)
        .order("last_login", { ascending: false })
        .limit(1);

      if (psError) throw psError;

      if (playerServers && playerServers.length > 0) {
        const lastServerId = playerServers[0].server_id;
        setSelectedServerId(lastServerId);
        localStorage.setItem(`selected_server_${userId}`, lastServerId);
      }
    } catch (error) {
      console.error("Error loading server data:", error);
    } finally {
      setLoading(false);
    }
  };

  const selectServer = async (serverId: string) => {
    if (!userId) return;

    setSelectedServerId(serverId);
    localStorage.setItem(`selected_server_${userId}`, serverId);

    // Update or create player_servers record
    const { error } = await supabase
      .from("player_servers")
      .upsert(
        {
          user_id: userId,
          server_id: serverId,
          last_login: new Date().toISOString(),
        },
        {
          onConflict: "user_id,server_id",
        }
      );

    if (error) {
      console.error("Error updating server selection:", error);
    }
  };

  return {
    selectedServerId,
    servers,
    loading,
    selectServer,
    hasSelectedServer: !!selectedServerId,
  };
};
