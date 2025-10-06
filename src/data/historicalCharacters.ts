import { Character, Role, Rarity, Element } from "@/types/character";
import { getSkillsForRole, uniqueAbilities } from "./skills";
import cleopatra from "@/assets/heroes/cleopatra.jpg";
import joanOfArc from "@/assets/heroes/joan-of-arc.jpg";
import wuZetian from "@/assets/heroes/wu-zetian.jpg";
import elizabeth from "@/assets/heroes/elizabeth.jpg";
import mulan from "@/assets/heroes/mulan.jpg";
import marieCurie from "@/assets/heroes/marie-curie.jpg";
import nefertiti from "@/assets/heroes/nefertiti.jpg";
import nightingale from "@/assets/heroes/nightingale.jpg";
import tomoeGozen from "@/assets/heroes/tomoe-gozen.jpg";
import catherine from "@/assets/heroes/catherine.jpg";
import charLegendary1 from "@/assets/char-legendary-1.jpg";
import charEpic1 from "@/assets/char-epic-1.jpg";
import charRare1 from "@/assets/char-rare-1.jpg";

const elements: Element[] = ["Fire", "Water", "Earth", "Wind", "Light", "Dark"];

const getRandomElement = (seed: string): Element => {
  const hash = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return elements[hash % elements.length];
};

const createCharacter = (
  id: string, 
  name: string, 
  rarity: Rarity, 
  className: string, 
  role: Role, 
  basePower: number, 
  image: string,
  personality: string
): Character => {
  const baseStats = {
    Common: { hp: 800, attack: 80, defense: 60, speed: 70, critRate: 10 },
    Rare: { hp: 1200, attack: 120, defense: 90, speed: 85, critRate: 15 },
    Epic: { hp: 1800, attack: 180, defense: 135, speed: 100, critRate: 20 },
    Legendary: { hp: 2500, attack: 250, defense: 180, speed: 120, critRate: 25 },
  };

  const element = getRandomElement(id + name);
  const uniqueAbility = uniqueAbilities[id];

  return {
    id,
    name,
    rarity,
    class: className,
    role,
    element,
    power: basePower,
    image,
    level: 1,
    maxLevel: rarity === "Legendary" ? 100 : rarity === "Epic" ? 80 : rarity === "Rare" ? 60 : 40,
    experience: 0,
    skills: getSkillsForRole(role, rarity),
    uniqueAbility,
    equipment: {},
    stats: baseStats[rarity],
    personality,
    affection: 0,
  };
};

export const historicalCharacters: Character[] = [
  // Legendary - Emperors, Queens, Supreme Rulers
  createCharacter("h1", "Cleopatra VII", "Legendary", "Pharaoh", "Mage", 9950, cleopatra, "Intelligent and charismatic, she uses her wit and charm to captivate those around her. A natural leader with a mysterious allure."),
  createCharacter("h2", "Wu Zetian", "Legendary", "Empress", "Warrior", 9900, wuZetian, "Bold and ambitious, she broke through all barriers to rule an empire. Determined and strategic in all matters."),
  createCharacter("h3", "Elizabeth I", "Legendary", "Queen", "Support", 9850, elizabeth, "Wise and diplomatic, she knows how to inspire loyalty. Her words can rally armies or calm the fiercest storms."),
  createCharacter("h4", "Catherine the Great", "Legendary", "Empress", "Tank", 9920, catherine, "Strong-willed and protective, she stands as a shield for those she cares for. Unyielding in her convictions."),
  createCharacter("h5", "Nefertiti", "Legendary", "Queen", "Mage", 9880, nefertiti, "Elegant and mysterious, her beauty is matched only by her arcane power. She holds ancient secrets in her gaze."),
  createCharacter("h6", "Queen Victoria", "Legendary", "Monarch", "Support", 9800, charLegendary1, "Dignified and nurturing, she embodies the strength of an era. Her presence brings stability and grace."),
  createCharacter("h7", "Isabella I", "Legendary", "Queen", "Warrior", 9840, charLegendary1, "Passionate and fearless, she leads from the front. Her faith and determination know no bounds."),
  createCharacter("h8", "Hatshepsut", "Legendary", "Pharaoh", "Tank", 9890, charLegendary1, "Regal and powerful, she defied tradition to build monuments that last eternities. Unbreakable in spirit."),
  createCharacter("h9", "Empress Theodora", "Legendary", "Empress", "Mage", 9860, charLegendary1, "Cunning and influential, she rose from humble origins to shape an empire with her intellect and magic."),
  createCharacter("h10", "Maria Theresa", "Legendary", "Archduchess", "Support", 9820, charLegendary1, "Motherly yet formidable, she balances compassion with strength. A true matriarch of her realm."),

  // Epic - Warriors, Generals, Noble Heroes
  createCharacter("h11", "Joan of Arc", "Epic", "Saint Warrior", "Warrior", 8500, joanOfArc, "Pure-hearted and brave, she fights with divine conviction. Her faith makes her unstoppable on the battlefield."),
  createCharacter("h12", "Tomoe Gozen", "Epic", "Samurai", "Assassin", 8450, tomoeGozen, "Swift and deadly, she strikes from the shadows with precision. Honor guides her blade."),
  createCharacter("h13", "Hua Mulan", "Epic", "General", "Warrior", 8480, mulan, "Courageous and selfless, she disguised herself to protect her family. A true hero in every sense."),
  createCharacter("h14", "Boudica", "Epic", "Queen Warrior", "Tank", 8420, charEpic1, "Fierce and vengeful, she stands as an iron wall against oppression. Her rage fuels her strength."),
  createCharacter("h15", "Grace O'Malley", "Epic", "Pirate Queen", "Archer", 8390, charEpic1, "Free-spirited and cunning, she rules the seas with skill and charm. Adventure is in her blood."),
  createCharacter("h16", "Artemisia I", "Epic", "Naval Commander", "Warrior", 8460, charEpic1, "Strategic and bold, she commands respect through tactical genius. The sea itself bends to her will."),
  createCharacter("h17", "Zenobia", "Epic", "Queen Warrior", "Tank", 8440, charEpic1, "Proud and resilient, she defended her kingdom against empires. An indomitable force."),
  createCharacter("h18", "Khutulun", "Epic", "Princess Warrior", "Archer", 8370, charEpic1, "Competitive and skilled, she never lost in combat. Her arrows never miss their mark."),
  createCharacter("h19", "Nakano Takeko", "Epic", "Onna-musha", "Assassin", 8410, charEpic1, "Honorable and swift, she fights with the grace of falling cherry blossoms and the speed of lightning."),
  createCharacter("h20", "Laskarina Bouboulina", "Epic", "Admiral", "Warrior", 8380, charEpic1, "Revolutionary and passionate, she fights for freedom with unwavering determination."),
  createCharacter("h21", "Freydís Eiríksdóttir", "Epic", "Viking Shield-maiden", "Tank", 8430, charEpic1, "Fearless and wild, she embodies the untamed spirit of the north. Her battle cry echoes across frozen lands."),
  createCharacter("h22", "Ching Shih", "Epic", "Pirate Empress", "Archer", 8400, charEpic1, "Ruthless and brilliant, she commanded the largest pirate fleet in history. None challenge her authority."),
  createCharacter("h23", "Anne Bonny", "Epic", "Pirate", "Assassin", 8360, charEpic1, "Wild and unpredictable, she lives for the thrill of the hunt. Danger is her constant companion."),
  createCharacter("h24", "Mary Read", "Epic", "Pirate", "Archer", 8350, charEpic1, "Disguised warrior with a sharp eye, she proves herself equal to any man on the high seas."),
  createCharacter("h25", "Nzinga of Ndongo", "Epic", "Queen Warrior", "Warrior", 8470, charEpic1, "Tactical and fierce, she outsmarted colonial powers for decades. A symbol of resistance."),

  // Rare - Scholars, Artists, Skilled Professionals
  createCharacter("h26", "Marie Curie", "Rare", "Scientist", "Mage", 7200, marieCurie, "Brilliant and dedicated, she unlocked the secrets of radioactivity. Her intellect shines like radium."),
  createCharacter("h27", "Florence Nightingale", "Rare", "Nurse", "Support", 7150, nightingale, "Compassionate and tireless, she heals wounds of body and spirit. The lamp she carries lights the darkest hours."),
  createCharacter("h28", "Ada Lovelace", "Rare", "Mathematician", "Mage", 7180, charRare1, "Visionary and analytical, she saw the future in numbers and code. A pioneer of computation."),
  createCharacter("h29", "Hypatia", "Rare", "Philosopher", "Mage", 7220, charRare1, "Wise and eloquent, she taught mathematics and astronomy in ancient times. Her mind transcends eras."),
  createCharacter("h30", "Hildegard of Bingen", "Rare", "Abbess", "Support", 7140, charRare1, "Mystical and nurturing, she combines divine visions with healing arts. A true spiritual guide."),
  createCharacter("h31", "Sappho", "Rare", "Poet", "Mage", 7190, charRare1, "Passionate and lyrical, her words weave spells of emotion. Love and beauty flow from her verses."),
  createCharacter("h32", "Sei Shonagon", "Rare", "Courtesan Writer", "Support", 7130, charRare1, "Witty and observant, she captures life's moments with elegant prose. Her insights are timeless."),
  createCharacter("h33", "Murasaki Shikibu", "Rare", "Novelist", "Mage", 7170, charRare1, "Creative and imaginative, she penned the world's first novel. Her stories transport you to another realm."),
  createCharacter("h34", "Mary Shelley", "Rare", "Author", "Mage", 7160, charRare1, "Dark and imaginative, she created life through her gothic tales. Her creativity knows no bounds."),
  createCharacter("h35", "Jane Austen", "Rare", "Novelist", "Support", 7120, charRare1, "Sharp-witted and charming, she dissects society with humor and grace. Her observations are both cutting and kind."),
  createCharacter("h36", "Emily Dickinson", "Rare", "Poet", "Mage", 7155, charRare1, "Introspective and profound, she finds magic in solitude. Her words unlock hidden depths of the soul."),
  createCharacter("h37", "Rosalind Franklin", "Rare", "Biophysicist", "Mage", 7195, charRare1, "Meticulous and brilliant, she revealed the structure of life itself. Her precision is unmatched."),
  createCharacter("h38", "Hedy Lamarr", "Rare", "Actress-Inventor", "Support", 7175, charRare1, "Glamorous and ingenious, she's both a Hollywood star and tech pioneer. Beauty and brains combined."),
  createCharacter("h39", "Artemisia Gentileschi", "Rare", "Painter", "Archer", 7165, charRare1, "Passionate and powerful, her art depicts strength and vulnerability. Each brushstroke tells a story."),
  createCharacter("h40", "Sojourner Truth", "Rare", "Activist", "Tank", 7185, charRare1, "Courageous and eloquent, she stood tall against injustice. Her voice still echoes with truth."),

  // Common - Activists, Pioneers, Everyday Heroes
  createCharacter("h41", "Harriet Tubman", "Common", "Conductor", "Support", 6200, charRare1, "Brave and selfless, she led hundreds to freedom. Her compassion saved countless lives."),
  createCharacter("h42", "Susan B. Anthony", "Common", "Suffragist", "Support", 6180, charRare1, "Determined and persistent, she fought tirelessly for equality. Her conviction never wavered."),
  createCharacter("h43", "Rosa Parks", "Common", "Activist", "Tank", 6190, charRare1, "Quiet but unyielding, she sparked a revolution by refusing to move. True strength comes from within."),
  createCharacter("h44", "Mother Teresa", "Common", "Humanitarian", "Support", 6170, charRare1, "Kind and devoted, she dedicated her life to the poorest of the poor. Pure compassion personified."),
  createCharacter("h45", "Amelia Earhart", "Common", "Aviator", "Archer", 6210, charRare1, "Adventurous and fearless, she soared where few dared to fly. The sky is never the limit for her."),
  createCharacter("h46", "Helen Keller", "Common", "Author-Activist", "Support", 6160, charRare1, "Inspiring and resilient, she overcame impossible odds. Her spirit illuminates the darkness."),
  createCharacter("h47", "Anne Frank", "Common", "Diarist", "Support", 6150, charRare1, "Hopeful and innocent, even in the darkest times. Her words remind us of humanity's light."),
  createCharacter("h48", "Malala Yousafzai", "Common", "Activist", "Mage", 6220, charRare1, "Brave and outspoken, she fights for education against all odds. Her voice empowers millions."),
  createCharacter("h49", "Frida Kahlo", "Common", "Artist", "Mage", 6195, charRare1, "Vibrant and passionate, she painted her pain into beauty. Every scar tells a story of survival."),
  createCharacter("h50", "Sacagawea", "Common", "Guide", "Archer", 6205, charRare1, "Resourceful and brave, she led explorers through uncharted lands. A pathfinder in every sense."),
  createCharacter("h51", "Pocahontas", "Common", "Peacemaker", "Support", 6175, charRare1, "Gentle and diplomatic, she bridged two worlds. Her kindness brought understanding."),
  createCharacter("h52", "Yaa Asantewaa", "Common", "Queen Mother", "Warrior", 6215, charRare1, "Fierce and protective, she led her people in battle when others would not. A warrior queen."),
  createCharacter("h53", "Emmeline Pankhurst", "Common", "Suffragette", "Tank", 6185, charRare1, "Militant and passionate, she fought tooth and nail for women's rights. Actions speak louder than words."),
  createCharacter("h54", "Simone de Beauvoir", "Common", "Philosopher", "Mage", 6165, charRare1, "Intellectual and independent, she challenged society's view of women. A pioneer of feminist thought."),
  createCharacter("h55", "Wangari Maathai", "Common", "Environmentalist", "Support", 6155, charRare1, "Nurturing and visionary, she planted seeds of change across a nation. Growth starts small."),
  createCharacter("h56", "Rigoberta Menchú", "Common", "Activist", "Support", 6145, charRare1, "Courageous and vocal, she gave voice to the voiceless. Justice is her mission."),
  createCharacter("h57", "Aung San Suu Kyi", "Common", "Leader", "Tank", 6175, charRare1, "Principled and resilient, she stood firm against tyranny for decades. Democracy is worth the sacrifice."),
  createCharacter("h58", "Benazir Bhutto", "Common", "Prime Minister", "Warrior", 6190, charRare1, "Bold and pioneering, she broke barriers in politics. Leadership knows no gender."),
  createCharacter("h59", "Indira Gandhi", "Common", "Prime Minister", "Tank", 6200, charRare1, "Strong and decisive, she ruled with an iron will. Power and purpose combined."),
  createCharacter("h60", "Golda Meir", "Common", "Prime Minister", "Warrior", 6185, charRare1, "Tough and pragmatic, she led her nation through turbulent times. Strength forged in adversity."),
  createCharacter("h61", "Margaret Thatcher", "Common", "Prime Minister", "Tank", 6195, charRare1, "Uncompromising and determined, she earned her iron reputation. Resolve never breaks."),
  createCharacter("h62", "Eleanor Roosevelt", "Common", "First Lady", "Support", 6170, charRare1, "Compassionate and activist, she redefined what it means to serve. Kindness changes the world."),
];
