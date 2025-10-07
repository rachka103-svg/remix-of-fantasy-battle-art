export interface CampaignStage {
  id: number;
  name: string;
  chapter: number;
  description: string;
  preDialogue?: Array<{ speaker: string; text: string; avatar?: string }>;
  postDialogue?: Array<{ speaker: string; text: string; avatar?: string }>;
  isBoss: boolean;
  enemyCount: number;
  storyUnlock?: string;
}

export const campaignStages: CampaignStage[] = [
  // Chapter 1: The Awakening (Stages 1-10)
  {
    id: 1,
    name: "Dawn of Heroes",
    chapter: 1,
    description: "Your journey begins in a world where legendary figures from history have been summoned to fight an ancient darkness.",
    preDialogue: [
      { speaker: "Narrator", text: "In a realm where time has no meaning, heroes from across history gather...", avatar: "📜" },
      { speaker: "Guide", text: "Welcome, summoner. You have been chosen to unite the greatest warriors of all time.", avatar: "✨" }
    ],
    postDialogue: [
      { speaker: "Guide", text: "Excellent work! Your first victory marks the beginning of an epic journey.", avatar: "✨" }
    ],
    isBoss: false,
    enemyCount: 3
  },
  {
    id: 2,
    name: "Rising Shadows",
    chapter: 1,
    description: "Dark forces stir in the eastern lands. Local militia reports strange creatures attacking villages.",
    isBoss: false,
    enemyCount: 3
  },
  {
    id: 3,
    name: "The Forgotten Path",
    chapter: 1,
    description: "An ancient road leads deeper into mystery. What secrets does it hold?",
    isBoss: false,
    enemyCount: 4
  },
  {
    id: 4,
    name: "Whispers in the Dark",
    chapter: 1,
    description: "Strange whispers echo through the night. Something powerful awakens.",
    isBoss: false,
    enemyCount: 4
  },
  {
    id: 5,
    name: "Trial of Strength",
    chapter: 1,
    description: "Before facing greater threats, you must prove your team's worth.",
    preDialogue: [
      { speaker: "Guide", text: "The first trial approaches. Show me the strength of your bonds!", avatar: "✨" }
    ],
    isBoss: false,
    enemyCount: 5
  },
  {
    id: 6,
    name: "Moonlit Ambush",
    chapter: 1,
    description: "Under the full moon, enemies strike when least expected.",
    isBoss: false,
    enemyCount: 5
  },
  {
    id: 7,
    name: "The Ancient Guardian",
    chapter: 1,
    description: "A powerful entity blocks your path. Is it friend or foe?",
    isBoss: false,
    enemyCount: 5
  },
  {
    id: 8,
    name: "Echoes of War",
    chapter: 1,
    description: "Battle scars litter this battlefield. What conflict raged here?",
    isBoss: false,
    enemyCount: 6
  },
  {
    id: 9,
    name: "The Gathering Storm",
    chapter: 1,
    description: "Dark clouds gather. A great evil approaches.",
    preDialogue: [
      { speaker: "Guide", text: "Steel yourself, summoner. A powerful adversary awaits ahead...", avatar: "✨" }
    ],
    isBoss: false,
    enemyCount: 6
  },
  {
    id: 10,
    name: "Shadow Lord Malakar",
    chapter: 1,
    description: "BOSS: The first great evil reveals itself. Defeat Shadow Lord Malakar to protect the realm!",
    preDialogue: [
      { speaker: "Malakar", text: "Foolish mortals! You dare challenge the Shadow Lord?", avatar: "💀" },
      { speaker: "Malakar", text: "I shall consume your souls and add your heroes to my eternal army!", avatar: "💀" }
    ],
    postDialogue: [
      { speaker: "Guide", text: "Incredible! You've defeated Malakar! But this was only the beginning...", avatar: "✨" },
      { speaker: "Guide", text: "Greater challenges await. Prepare yourself for Chapter 2.", avatar: "✨" }
    ],
    isBoss: true,
    enemyCount: 1,
    storyUnlock: "Chapter 2: The Crystal Sanctum"
  },
  
  // Chapter 2: The Crystal Sanctum (Stages 11-20)
  {
    id: 11,
    name: "Crystal Caverns",
    chapter: 2,
    description: "Venture into crystalline caves that shimmer with ancient magic.",
    preDialogue: [
      { speaker: "Narrator", text: "With Malakar defeated, you discover an ancient crystal sanctum...", avatar: "📜" }
    ],
    isBoss: false,
    enemyCount: 4
  },
  {
    id: 12,
    name: "Frozen Guardians",
    chapter: 2,
    description: "Ice-bound warriors awaken from their eternal slumber.",
    isBoss: false,
    enemyCount: 4
  },
  {
    id: 13,
    name: "The Mirror Maze",
    chapter: 2,
    description: "Reflections deceive and disorient. Find the true path forward.",
    isBoss: false,
    enemyCount: 5
  },
  {
    id: 14,
    name: "Sanctum Defenders",
    chapter: 2,
    description: "Magical constructs protect the inner chambers.",
    isBoss: false,
    enemyCount: 5
  },
  {
    id: 15,
    name: "Trial of Elements",
    chapter: 2,
    description: "Face challenges from fire, water, earth, and air.",
    isBoss: false,
    enemyCount: 5
  },
  {
    id: 16,
    name: "The Corrupted Grove",
    chapter: 2,
    description: "Nature itself has been twisted by dark magic.",
    isBoss: false,
    enemyCount: 6
  },
  {
    id: 17,
    name: "Arcane Sentinels",
    chapter: 2,
    description: "Ancient magical guardians bar your progress.",
    isBoss: false,
    enemyCount: 6
  },
  {
    id: 18,
    name: "The Prism Chamber",
    chapter: 2,
    description: "Light refracts through countless crystals, creating deadly traps.",
    isBoss: false,
    enemyCount: 6
  },
  {
    id: 19,
    name: "Approaching Darkness",
    chapter: 2,
    description: "A sinister presence grows stronger with each step forward.",
    preDialogue: [
      { speaker: "Guide", text: "Something far more powerful than Malakar waits ahead...", avatar: "✨" }
    ],
    isBoss: false,
    enemyCount: 7
  },
  {
    id: 20,
    name: "Crystal Empress Lysara",
    chapter: 2,
    description: "BOSS: The Crystal Empress has been corrupted! Free her from darkness!",
    preDialogue: [
      { speaker: "Lysara", text: "The crystals... they sing of your arrival...", avatar: "💎" },
      { speaker: "Lysara", text: "But I am bound by shadows. You must defeat me to break this curse!", avatar: "💎" }
    ],
    postDialogue: [
      { speaker: "Lysara", text: "*gasps* Thank you... the darkness releases its grip...", avatar: "💎" },
      { speaker: "Lysara", text: "Go forth, brave ones. Deeper evils lie ahead in the Volcanic Depths.", avatar: "💎" }
    ],
    isBoss: true,
    enemyCount: 1,
    storyUnlock: "Chapter 3: The Volcanic Depths"
  },

  // Chapter 3: The Volcanic Depths (Stages 21-30)
  {
    id: 21,
    name: "Gates of Flame",
    chapter: 3,
    description: "Enter the scorching volcanic region where fire reigns supreme.",
    preDialogue: [
      { speaker: "Narrator", text: "The path leads to a realm of eternal fire and molten rock...", avatar: "📜" }
    ],
    isBoss: false,
    enemyCount: 5
  },
  {
    id: 22,
    name: "Lava Flows",
    chapter: 3,
    description: "Navigate treacherous rivers of molten stone.",
    isBoss: false,
    enemyCount: 5
  },
  {
    id: 23,
    name: "Ash Wraiths",
    chapter: 3,
    description: "Spirits of flame emerge from the volcanic ash.",
    isBoss: false,
    enemyCount: 5
  },
  {
    id: 24,
    name: "The Forge of Ancients",
    chapter: 3,
    description: "An ancient forge still burns with primordial fire.",
    isBoss: false,
    enemyCount: 6
  },
  {
    id: 25,
    name: "Fire Giants",
    chapter: 3,
    description: "Enormous beings of living flame block your way.",
    isBoss: false,
    enemyCount: 6
  },
  {
    id: 26,
    name: "Obsidian Tunnels",
    chapter: 3,
    description: "Dark glass corridors hide deadly surprises.",
    isBoss: false,
    enemyCount: 6
  },
  {
    id: 27,
    name: "Magma Chamber",
    chapter: 3,
    description: "The heart of the volcano pulses with raw power.",
    isBoss: false,
    enemyCount: 7
  },
  {
    id: 28,
    name: "Phoenix Nest",
    chapter: 3,
    description: "Legendary firebirds defend their sacred domain.",
    isBoss: false,
    enemyCount: 7
  },
  {
    id: 29,
    name: "The Inferno Gate",
    chapter: 3,
    description: "Beyond this gate lies the master of fire itself.",
    preDialogue: [
      { speaker: "Guide", text: "The heat is unbearable here. Prepare for your greatest challenge yet!", avatar: "✨" }
    ],
    isBoss: false,
    enemyCount: 7
  },
  {
    id: 30,
    name: "Inferno King Pyraxius",
    chapter: 3,
    description: "BOSS: The ancient Inferno King rises from his volcanic throne!",
    preDialogue: [
      { speaker: "Pyraxius", text: "MORTALS! You dare enter MY domain?!", avatar: "🔥" },
      { speaker: "Pyraxius", text: "I shall reduce you to ASHES!", avatar: "🔥" }
    ],
    postDialogue: [
      { speaker: "Pyraxius", text: "Impressive... No mortal has bested me in millennia...", avatar: "🔥" },
      { speaker: "Guide", text: "Half the journey complete! The trials grow ever harder from here.", avatar: "✨" }
    ],
    isBoss: true,
    enemyCount: 1,
    storyUnlock: "Chapter 4: The Celestial Realm"
  },

  // Chapter 4: The Celestial Realm (Stages 31-40)
  {
    id: 31,
    name: "Stairway to Heaven",
    chapter: 4,
    description: "Ascend beyond the mortal realm into the clouds above.",
    preDialogue: [
      { speaker: "Narrator", text: "Having conquered fire, you now rise to the celestial domain...", avatar: "📜" }
    ],
    isBoss: false,
    enemyCount: 6
  },
  {
    id: 32,
    name: "Cloud Gardens",
    chapter: 4,
    description: "Ethereal gardens float among the heavens.",
    isBoss: false,
    enemyCount: 6
  },
  {
    id: 33,
    name: "Sky Guardians",
    chapter: 4,
    description: "Angelic warriors test your worthiness.",
    isBoss: false,
    enemyCount: 6
  },
  {
    id: 34,
    name: "The Lightning Spire",
    chapter: 4,
    description: "Towers of pure electricity crackle with power.",
    isBoss: false,
    enemyCount: 7
  },
  {
    id: 35,
    name: "Storm Riders",
    chapter: 4,
    description: "Warriors who command thunder and lightning.",
    isBoss: false,
    enemyCount: 7
  },
  {
    id: 36,
    name: "The Astral Plane",
    chapter: 4,
    description: "Reality itself bends in this dimensional rift.",
    isBoss: false,
    enemyCount: 7
  },
  {
    id: 37,
    name: "Constellation Warriors",
    chapter: 4,
    description: "Living embodiments of the stars themselves.",
    isBoss: false,
    enemyCount: 8
  },
  {
    id: 38,
    name: "Heaven's Vault",
    chapter: 4,
    description: "The treasury of the gods, fiercely protected.",
    isBoss: false,
    enemyCount: 8
  },
  {
    id: 39,
    name: "Divine Threshold",
    chapter: 4,
    description: "The final test before the throne room.",
    preDialogue: [
      { speaker: "Guide", text: "Beyond this gate sits a being of immense divine power...", avatar: "✨" }
    ],
    isBoss: false,
    enemyCount: 8
  },
  {
    id: 40,
    name: "Celestial Sovereign Aetheria",
    chapter: 4,
    description: "BOSS: The ruler of the heavens herself stands before you!",
    preDialogue: [
      { speaker: "Aetheria", text: "You have proven yourself worthy of reaching my domain.", avatar: "👑" },
      { speaker: "Aetheria", text: "But can you withstand the full might of the celestial throne?", avatar: "👑" }
    ],
    postDialogue: [
      { speaker: "Aetheria", text: "Remarkable... You possess power beyond mortal ken.", avatar: "👑" },
      { speaker: "Aetheria", text: "But beware, for the ultimate darkness awaits in the final chapter...", avatar: "👑" }
    ],
    isBoss: true,
    enemyCount: 1,
    storyUnlock: "Chapter 5: The Abyssal Depths"
  },

  // Chapter 5: The Abyssal Depths (Stages 41-50)
  {
    id: 41,
    name: "Descent into Darkness",
    chapter: 5,
    description: "Plunge into the deepest abyss where ancient evils dwell.",
    preDialogue: [
      { speaker: "Narrator", text: "The final chapter begins. Below lies the source of all corruption...", avatar: "📜" }
    ],
    isBoss: false,
    enemyCount: 7
  },
  {
    id: 42,
    name: "Void Creatures",
    chapter: 5,
    description: "Beings from beyond reality hunger for your essence.",
    isBoss: false,
    enemyCount: 7
  },
  {
    id: 43,
    name: "The Suffering Plains",
    chapter: 5,
    description: "A realm of eternal torment and despair.",
    isBoss: false,
    enemyCount: 8
  },
  {
    id: 44,
    name: "Nightmare Realm",
    chapter: 5,
    description: "Your deepest fears manifest as deadly enemies.",
    isBoss: false,
    enemyCount: 8
  },
  {
    id: 45,
    name: "The Corrupted Sanctum",
    chapter: 5,
    description: "What was once holy now drips with malevolence.",
    isBoss: false,
    enemyCount: 8
  },
  {
    id: 46,
    name: "Legion of the Damned",
    chapter: 5,
    description: "An army of fallen heroes turned to darkness.",
    isBoss: false,
    enemyCount: 9
  },
  {
    id: 47,
    name: "The Black Citadel",
    chapter: 5,
    description: "Fortress of the ultimate evil looms before you.",
    isBoss: false,
    enemyCount: 9
  },
  {
    id: 48,
    name: "The Four Horsemen",
    chapter: 5,
    description: "Elite champions of the dark lord stand guard.",
    preDialogue: [
      { speaker: "Horseman", text: "Turn back, fool. Only death awaits beyond this point.", avatar: "☠️" }
    ],
    isBoss: false,
    enemyCount: 4
  },
  {
    id: 49,
    name: "Throne of Shadows",
    chapter: 5,
    description: "The seat of ultimate darkness lies just ahead.",
    preDialogue: [
      { speaker: "Guide", text: "This is it, summoner. Everything has led to this moment!", avatar: "✨" },
      { speaker: "Guide", text: "Defeat the Dark Sovereign and save all realms from eternal darkness!", avatar: "✨" }
    ],
    isBoss: false,
    enemyCount: 9
  },
  {
    id: 50,
    name: "Dark Sovereign Nethermaw",
    chapter: 5,
    description: "FINAL BOSS: The source of all evil! Defeat Nethermaw and complete your legendary quest!",
    preDialogue: [
      { speaker: "Nethermaw", text: "So... the insects finally reach my throne...", avatar: "👹" },
      { speaker: "Nethermaw", text: "I am ETERNAL! I am INEVITABLE! I am the END OF ALL THINGS!", avatar: "👹" },
      { speaker: "Nethermaw", text: "Your heroes will kneel before me, or they will PERISH!", avatar: "👹" }
    ],
    postDialogue: [
      { speaker: "Nethermaw", text: "No... IMPOSSIBLE! How can mere mortals...", avatar: "👹" },
      { speaker: "Nethermaw", text: "*fades into darkness* This isn't... over...", avatar: "👹" },
      { speaker: "Guide", text: "YOU DID IT! The realms are saved! You are a true legendary summoner!", avatar: "✨" },
      { speaker: "Narrator", text: "And so, the greatest heroes of all time triumphed over darkness itself.", avatar: "📜" },
      { speaker: "Narrator", text: "But legends whisper of even greater challenges yet to come... [New Game+ Unlocked]", avatar: "📜" }
    ],
    isBoss: true,
    enemyCount: 1,
    storyUnlock: "NEW GAME+ UNLOCKED! Hard & Nightmare modes now available!"
  }
];

export const getStageData = (stageId: number): CampaignStage | undefined => {
  return campaignStages.find(s => s.id === stageId);
};

export const getChapterStages = (chapter: number): CampaignStage[] => {
  return campaignStages.filter(s => s.chapter === chapter);
};
