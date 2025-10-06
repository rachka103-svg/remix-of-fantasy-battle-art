import { OfflineRewards } from "@/types/battle";

const OFFLINE_REWARDS_KEY = "fantasy_battle_offline_data";
const MAX_OFFLINE_HOURS = 8; // Maximum 8 hours of offline rewards

export const saveOfflineTime = () => {
  localStorage.setItem(OFFLINE_REWARDS_KEY, Date.now().toString());
};

export const calculateOfflineRewards = (currentStage: number): OfflineRewards | null => {
  const lastTime = localStorage.getItem(OFFLINE_REWARDS_KEY);
  
  if (!lastTime) {
    saveOfflineTime();
    return null;
  }
  
  const timeDiff = Date.now() - parseInt(lastTime);
  const hoursAway = timeDiff / (1000 * 60 * 60);
  
  if (hoursAway < 0.25) { // Less than 15 minutes
    return null;
  }
  
  const cappedHours = Math.min(hoursAway, MAX_OFFLINE_HOURS);
  
  // Calculate battles based on stage difficulty (1 battle per 10 minutes)
  const battlesCompleted = Math.floor(cappedHours * 6);
  
  // Base rewards per battle scale with current stage
  const gemsPerBattle = 10 + currentStage * 2;
  const expPerBattle = 20 + currentStage * 5;
  
  const materials: { [key: string]: number } = {
    "Gold Coins": Math.floor(battlesCompleted * (5 + currentStage)),
    "Enhancement Stones": Math.floor(battlesCompleted * 0.5),
    "Skill Books": Math.floor(battlesCompleted * 0.2),
  };
  
  return {
    timeAway: cappedHours,
    battlesCompleted,
    gems: battlesCompleted * gemsPerBattle,
    exp: battlesCompleted * expPerBattle,
    materials,
  };
};

export const clearOfflineData = () => {
  saveOfflineTime();
};
