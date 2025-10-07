export interface LevelReward {
  level: number;
  gems: number;
  materials: { [key: string]: number };
  equipment?: string; // Equipment ID for special rewards
  description: string;
}

/**
 * Generate level-based rewards
 * Rewards every 5 levels with bigger rewards every 10 levels
 */
export const getLevelRewards = (level: number): LevelReward | null => {
  // No reward if not a milestone level
  if (level % 5 !== 0) return null;

  const isLevel10Milestone = level % 10 === 0;
  
  if (isLevel10Milestone) {
    // Every 10 levels: Big rewards
    return {
      level,
      gems: 500 + (level * 25),
      materials: {
        "Gold Coins": 1000 + (level * 50),
        "Enhancement Stones": 10 + Math.floor(level / 10),
        "Evolution Crystals": 3 + Math.floor(level / 20),
      },
      description: `Level ${level} Milestone - Major Reward!`,
    };
  } else {
    // Every 5 levels: Standard rewards
    return {
      level,
      gems: 200 + (level * 10),
      materials: {
        "Gold Coins": 500 + (level * 20),
        "Enhancement Stones": 5 + Math.floor(level / 10),
      },
      description: `Level ${level} Milestone - Bonus Reward!`,
    };
  }
};

/**
 * Check if player has unclaimed level rewards
 */
export const hasUnclaimedLevelRewards = (
  currentLevel: number,
  lastClaimedLevel: number
): boolean => {
  for (let level = lastClaimedLevel + 1; level <= currentLevel; level++) {
    if (level % 5 === 0) {
      return true;
    }
  }
  return false;
};

/**
 * Get all unclaimed rewards up to current level
 */
export const getUnclaimedRewards = (
  currentLevel: number,
  lastClaimedLevel: number
): LevelReward[] => {
  const rewards: LevelReward[] = [];
  
  for (let level = lastClaimedLevel + 1; level <= currentLevel; level++) {
    const reward = getLevelRewards(level);
    if (reward) {
      rewards.push(reward);
    }
  }
  
  return rewards;
};