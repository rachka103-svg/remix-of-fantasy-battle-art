import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useAutoSave } from "@/hooks/useAutoSave";
import { supabase } from "@/integrations/supabase/client";

interface GameLoadingScreenProps {
  onLoadComplete: () => void;
}

export const GameLoadingScreen = ({ onLoadComplete }: GameLoadingScreenProps) => {
  const [loadingMessage, setLoadingMessage] = useState("Connecting...");
  const { loadProgress } = useAutoSave();

  useEffect(() => {
    const loadGameData = async () => {
      try {
        setLoadingMessage("Checking authentication...");
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          setLoadingMessage("No user found");
          onLoadComplete();
          return;
        }

        setLoadingMessage("Loading your progress...");
        await loadProgress();

        setLoadingMessage("Ready!");
        setTimeout(onLoadComplete, 500);
      } catch (error) {
        console.error("Failed to load game data:", error);
        setLoadingMessage("Failed to load progress, starting fresh...");
        setTimeout(onLoadComplete, 1000);
      }
    };

    loadGameData();
  }, [loadProgress, onLoadComplete]);

  return (
    <div className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="text-center space-y-4">
        <Loader2 className="w-16 h-16 animate-spin mx-auto text-primary" />
        <h2 className="text-2xl font-bold gradient-primary bg-clip-text text-transparent">
          {loadingMessage}
        </h2>
        <div className="w-64 h-2 bg-muted rounded-full overflow-hidden mx-auto">
          <div className="h-full bg-gradient-to-r from-primary to-secondary animate-pulse rounded-full" />
        </div>
      </div>
    </div>
  );
};
