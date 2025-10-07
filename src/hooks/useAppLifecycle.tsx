import { useEffect } from "react";
import { App } from "@capacitor/app";
import { useAutoSave } from "./useAutoSave";
import { supabase } from "@/integrations/supabase/client";

interface AppLifecycleOptions {
  onBackground?: () => void;
  onForeground?: () => void;
  onBeforeUnload?: () => void;
}

export const useAppLifecycle = (options: AppLifecycleOptions = {}) => {
  const { saveProgress, manualSave } = useAutoSave();

  useEffect(() => {
    // Save when app goes to background (visibility change)
    const handleVisibilityChange = async () => {
      if (document.hidden) {
        console.log("App going to background, saving...");
        options.onBackground?.();
        
        // Force immediate save
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await manualSave();
        }
      } else {
        console.log("App coming to foreground");
        options.onForeground?.();
      }
    };

    // Save when app is about to close/reload
    const handleBeforeUnload = async (e: BeforeUnloadEvent) => {
      console.log("App closing, saving...");
      options.onBeforeUnload?.();
      
      // Force immediate save
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await manualSave();
      }
    };

    // Save when page loses focus
    const handleBlur = async () => {
      console.log("Page lost focus, saving...");
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await manualSave();
      }
    };

    // Mobile: Save when app goes to background (Capacitor)
    let pauseListener: any;
    let resumeListener: any;

    const setupCapacitorListeners = async () => {
      try {
        // Listen for app state changes
        pauseListener = await App.addListener('appStateChange', async (state) => {
          if (!state.isActive) {
            console.log("Capacitor: App paused, saving...");
            options.onBackground?.();
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
              await manualSave();
            }
          } else {
            console.log("Capacitor: App resumed");
            options.onForeground?.();
          }
        });

        // Also listen for pause event
        resumeListener = await App.addListener('pause', async () => {
          console.log("Capacitor: App pause event, saving...");
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            await manualSave();
          }
        });
      } catch (error) {
        // Capacitor not available (web platform)
        console.log("Capacitor App plugin not available");
      }
    };

    setupCapacitorListeners();

    // Register all event listeners
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("pagehide", handleBeforeUnload);

    // Cleanup
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("pagehide", handleBeforeUnload);
      
      if (pauseListener) {
        pauseListener.remove();
      }
      if (resumeListener) {
        resumeListener.remove();
      }
    };
  }, [options, manualSave]);

  return {
    saveProgress,
    manualSave,
  };
};
