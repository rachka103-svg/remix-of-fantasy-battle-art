export interface SkillEffect {
  type: "team_boost" | "enemy_debuff";
  percentage: number; // Percentage modifier (e.g., 10 = 10% boost/reduction)
  duration: number;
}

export interface BattleCharacter {
  id: string;
  name: string;
  power: number;
  skills: SkillEffect[];
}

export interface BattleLog {
  turn: number;
  attacker: string;
  defender: string;
  damage: number;
  action: string;
  critical?: boolean;
}

export interface IdleProgress {
  startTime: number;
  currentStage: number;
  battlesCompleted: number;
  rewards: {
    gems: number;
    exp: number;
    materials: { [key: string]: number };
  };
}

export interface OfflineRewards {
  timeAway: number;
  battlesCompleted: number;
  gems: number;
  exp: number;
  materials: { [key: string]: number };
}

export type BattleMode = "campaign" | "boss" | "tower" | "idle";

export interface Boss {
  id: string;
  name: string;
  image: string;
  hp: number;
  attack: number;
  defense: number;
  skills: string[];
  rewards: {
    gems: number;
    exp: number;
    materials: { [key: string]: number };
  };
  difficulty: "Normal" | "Hard" | "Nightmare";
}

export interface TowerFloor {
  floor: number;
  enemies: number;
  difficulty: number;
  rewards: {
    gems: number;
    exp: number;
  };
  cleared: boolean;
}
