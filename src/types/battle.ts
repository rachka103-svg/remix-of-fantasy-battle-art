export interface BuffEffect {
  type: "attack" | "defense" | "speed" | "critRate";
  value: number;
  duration: number;
}

export interface BattleCharacter {
  id: string;
  name: string;
  role: string;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
  critRate: number;
  skillCooldowns: number[];
  buffs: BuffEffect[];
  position: number; // 0-2 for front, 3-5 for back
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
