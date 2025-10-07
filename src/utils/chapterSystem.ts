export interface Chapter {
  id: number;
  name: string;
  startStage: number;
  endStage: number;
  description: string;
  bossStage: number;
}

export const chapters: Chapter[] = [
  {
    id: 1,
    name: "The Awakening",
    startStage: 1,
    endStage: 10,
    description: "Begin your journey as legendary heroines awaken to defend the realm.",
    bossStage: 10,
  },
  {
    id: 2,
    name: "Rising Conflict",
    startStage: 11,
    endStage: 20,
    description: "Dark forces gather strength. The heroines must unite.",
    bossStage: 20,
  },
  {
    id: 3,
    name: "Trials of Fire",
    startStage: 21,
    endStage: 30,
    description: "Face the burning trials and prove your worth in combat.",
    bossStage: 30,
  },
  {
    id: 4,
    name: "Frozen Depths",
    startStage: 31,
    endStage: 40,
    description: "Journey into the frozen wastelands where ancient evils sleep.",
    bossStage: 40,
  },
  {
    id: 5,
    name: "Shadow Realm",
    startStage: 41,
    endStage: 50,
    description: "Enter the realm of shadows where reality bends and twists.",
    bossStage: 50,
  },
  {
    id: 6,
    name: "Celestial Gates",
    startStage: 51,
    endStage: 60,
    description: "Ascend to the celestial gates and challenge divine guardians.",
    bossStage: 60,
  },
  {
    id: 7,
    name: "Abyssal Descent",
    startStage: 61,
    endStage: 70,
    description: "Descend into the abyss where nightmares become reality.",
    bossStage: 70,
  },
  {
    id: 8,
    name: "Dragon's Domain",
    startStage: 71,
    endStage: 80,
    description: "Enter the domain of ancient dragons who rule with fire and fury.",
    bossStage: 80,
  },
  {
    id: 9,
    name: "Apocalypse Rising",
    startStage: 81,
    endStage: 90,
    description: "The end times approach. Only the strongest will survive.",
    bossStage: 90,
  },
  {
    id: 10,
    name: "Eternal Throne",
    startStage: 91,
    endStage: 100,
    description: "Challenge the supreme rulers for the Eternal Throne.",
    bossStage: 100,
  },
];

export const getChapterByStage = (stage: number): Chapter | undefined => {
  return chapters.find(
    (chapter) => stage >= chapter.startStage && stage <= chapter.endStage
  );
};

export const isChapterUnlocked = (chapterId: number, highestStage: number): boolean => {
  const chapter = chapters.find((c) => c.id === chapterId);
  if (!chapter) return false;
  
  // Chapter is unlocked if player has cleared the previous chapter's boss
  if (chapterId === 1) return true;
  
  const previousChapter = chapters.find((c) => c.id === chapterId - 1);
  return previousChapter ? highestStage >= previousChapter.bossStage : false;
};

export const getNextUnlockedChapter = (highestStage: number): Chapter | undefined => {
  for (const chapter of chapters) {
    if (highestStage < chapter.endStage) {
      return chapter;
    }
  }
  return chapters[chapters.length - 1]; // Return last chapter if all completed
};