import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface GameProgress {
  level: number;
  score: number;
  inventory: any[];
  position: { x?: number; y?: number };
  settings: { sound?: boolean; vibration?: boolean; [key: string]: any };
  current_team: any[];
}

interface AutoSaveOptions {
  onSaveSuccess?: () => void;
  onSaveError?: (error: Error) => void;
  debounceMs?: number;
}

export const useAutoSave = (options: AutoSaveOptions = {}) => {
  const { onSaveSuccess, onSaveError, debounceMs = 1000 } = options;
  
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [saveQueue, setSaveQueue] = useState<GameProgress | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const retryCountRef = useRef(0);
  const maxRetries = 3;

  // Auto-save with debouncing and retry logic
  const saveProgress = useCallback(async (data: Partial<GameProgress>, immediate = false) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.error("No user logged in, cannot save progress");
      return;
    }

    // Queue the save
    setSaveQueue(prev => ({ ...prev, ...data } as GameProgress));

    // Clear existing timeout if not immediate
    if (saveTimeoutRef.current && !immediate) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Execute save
    const executeSave = async () => {
      try {
        setIsSaving(true);
        
        // Get current server ID
        const selectedServerId = localStorage.getItem(`selected_server_${user.id}`);
        if (!selectedServerId) {
          console.warn("No server selected for save");
          setIsSaving(false);
          return;
        }
        
        const { error } = await supabase
          .from("game_progress")
          .upsert({
            user_id: user.id,
            server_id: selectedServerId,
            ...data,
            last_saved: new Date().toISOString(),
          });

        if (error) throw error;

        setLastSaved(new Date());
        retryCountRef.current = 0;
        setSaveQueue(null);
        onSaveSuccess?.();
        
      } catch (error) {
        console.error("Save failed:", error);
        
        // Retry logic
        if (retryCountRef.current < maxRetries) {
          retryCountRef.current++;
          console.log(`Retrying save (${retryCountRef.current}/${maxRetries})...`);
          
          // Exponential backoff
          setTimeout(() => executeSave(), 1000 * Math.pow(2, retryCountRef.current));
        } else {
          onSaveError?.(error as Error);
          toast.error("Failed to save progress. Will retry when connection is restored.");
        }
      } finally {
        setIsSaving(false);
      }
    };

    if (immediate) {
      await executeSave();
    } else {
      saveTimeoutRef.current = setTimeout(executeSave, debounceMs);
    }
  }, [debounceMs, onSaveSuccess, onSaveError]);

  // Load progress from database
  const loadProgress = useCallback(async (): Promise<GameProgress | null> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    try {
      // Get current server ID
      const selectedServerId = localStorage.getItem(`selected_server_${user.id}`);
      if (!selectedServerId) {
        console.warn("No server selected for load");
        return null;
      }

      const { data, error } = await supabase
        .from("game_progress")
        .select("*")
        .eq("user_id", user.id)
        .eq("server_id", selectedServerId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setLastSaved(new Date(data.last_saved));
        return {
          level: data.level,
          score: data.score,
          inventory: Array.isArray(data.inventory) ? data.inventory : [],
          position: typeof data.position === 'object' && data.position !== null ? data.position as { x?: number; y?: number } : {},
          settings: typeof data.settings === 'object' && data.settings !== null ? data.settings as { sound?: boolean; vibration?: boolean; [key: string]: any } : { sound: true, vibration: false },
          current_team: Array.isArray(data.current_team) ? data.current_team : [],
        };
      }
      
      return null;
    } catch (error) {
      console.error("Failed to load progress:", error);
      toast.error("Failed to load saved progress");
      return null;
    }
  }, []);

  // Manual save
  const manualSave = useCallback(async () => {
    if (saveQueue) {
      toast.loading("Saving progress...", { id: "manual-save" });
      await saveProgress(saveQueue, true);
      toast.success("Progress saved!", { id: "manual-save" });
    } else {
      toast.info("No changes to save");
    }
  }, [saveQueue, saveProgress]);

  // Retry queued saves when coming back online
  useEffect(() => {
    const handleOnline = () => {
      if (saveQueue) {
        console.log("Connection restored, retrying save...");
        saveProgress(saveQueue, true);
      }
    };

    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [saveQueue, saveProgress]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  return {
    saveProgress,
    loadProgress,
    manualSave,
    isSaving,
    lastSaved,
    hasPendingChanges: saveQueue !== null,
  };
};
