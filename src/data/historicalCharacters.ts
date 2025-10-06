import { Character, Role, Rarity, Element } from "@/types/character";
import { getSkillsForRole, uniqueAbilities } from "./skills";

// Legendary Heroes
import cleopatra from "@/assets/heroes/cleopatra.jpg";
import wuZetian from "@/assets/heroes/wu-zetian.jpg";
import elizabeth from "@/assets/heroes/elizabeth.jpg";
import catherine from "@/assets/heroes/catherine.jpg";
import nefertiti from "@/assets/heroes/nefertiti.jpg";
import victoria from "@/assets/heroes/victoria.jpg";
import isabella from "@/assets/heroes/isabella.jpg";
import hatshepsut from "@/assets/heroes/hatshepsut.jpg";
import theodora from "@/assets/heroes/theodora.jpg";
import mariaTheresa from "@/assets/heroes/maria-theresa.jpg";

// Epic Heroes
import joanOfArc from "@/assets/heroes/joan-of-arc.jpg";
import tomoeGozen from "@/assets/heroes/tomoe-gozen.jpg";
import mulan from "@/assets/heroes/mulan.jpg";
import boudica from "@/assets/heroes/boudica.jpg";
import graceOmalley from "@/assets/heroes/grace-omalley.jpg";
import artemisia from "@/assets/heroes/artemisia.jpg";
import zenobia from "@/assets/heroes/zenobia.jpg";
import khutulun from "@/assets/heroes/khutulun.jpg";
import nakanoTakeko from "@/assets/heroes/nakano-takeko.jpg";
import laskarina from "@/assets/heroes/laskarina.jpg";
import freydis from "@/assets/heroes/freydis.jpg";
import chingShih from "@/assets/heroes/ching-shih.jpg";
import anneBonny from "@/assets/heroes/anne-bonny.jpg";
import maryRead from "@/assets/heroes/mary-read.jpg";
import nzinga from "@/assets/heroes/nzinga.jpg";

// Rare Heroes
import marieCurie from "@/assets/heroes/marie-curie.jpg";
import nightingale from "@/assets/heroes/nightingale.jpg";
import adaLovelace from "@/assets/heroes/ada-lovelace.jpg";
import hypatia from "@/assets/heroes/hypatia.jpg";
import hildegard from "@/assets/heroes/hildegard.jpg";
import sappho from "@/assets/heroes/sappho.jpg";
import seiShonagon from "@/assets/heroes/sei-shonagon.jpg";
import murasaki from "@/assets/heroes/murasaki.jpg";
import maryShelley from "@/assets/heroes/mary-shelley.jpg";
import janeAusten from "@/assets/heroes/jane-austen.jpg";
import emilyDickinson from "@/assets/heroes/emily-dickinson.jpg";
import rosalindFranklin from "@/assets/heroes/rosalind-franklin.jpg";
import hedyLamarr from "@/assets/heroes/hedy-lamarr.jpg";
import artemisiaGentileschi from "@/assets/heroes/artemisia-gentileschi.jpg";
import sojournerTruth from "@/assets/heroes/sojourner-truth.jpg";

// Common Heroes
import harrietTubman from "@/assets/heroes/harriet-tubman.jpg";
import susanAnthony from "@/assets/heroes/susan-anthony.jpg";
import rosaParks from "@/assets/heroes/rosa-parks.jpg";
import motherTeresa from "@/assets/heroes/mother-teresa.jpg";
import ameliaEarhart from "@/assets/heroes/amelia-earhart.jpg";
import helenKeller from "@/assets/heroes/helen-keller.jpg";
import anneFrank from "@/assets/heroes/anne-frank.jpg";
import malala from "@/assets/heroes/malala.jpg";
import fridaKahlo from "@/assets/heroes/frida-kahlo.jpg";
import sacagawea from "@/assets/heroes/sacagawea.jpg";
import pocahontas from "@/assets/heroes/pocahontas.jpg";

// Placeholder for characters without custom portraits yet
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
  createCharacter("cleopatra", "Cleopatra VII", "Legendary", "Pharaoh", "Mage", 9950, cleopatra, "Intelligent and charismatic, she uses her wit and charm to captivate those around her. A natural leader with a mysterious allure."),
  createCharacter("wu-zetian", "Wu Zetian", "Legendary", "Empress", "Warrior", 9900, wuZetian, "Bold and ambitious, she broke through all barriers to rule an empire. Determined and strategic in all matters."),
  createCharacter("elizabeth", "Elizabeth I", "Legendary", "Queen", "Support", 9850, elizabeth, "Wise and diplomatic, she knows how to inspire loyalty. Her words can rally armies or calm the fiercest storms."),
  createCharacter("catherine", "Catherine the Great", "Legendary", "Empress", "Tank", 9920, catherine, "Strong-willed and protective, she stands as a shield for those she cares for. Unyielding in her convictions."),
  createCharacter("nefertiti", "Nefertiti", "Legendary", "Queen", "Mage", 9880, nefertiti, "Elegant and mysterious, her beauty is matched only by her arcane power. She holds ancient secrets in her gaze."),
  createCharacter("victoria", "Queen Victoria", "Legendary", "Monarch", "Support", 9800, victoria, "Dignified and nurturing, she embodies the strength of an era. Her presence brings stability and grace."),
  createCharacter("isabella", "Isabella I", "Legendary", "Queen", "Warrior", 9840, isabella, "Passionate and fearless, she leads from the front. Her faith and determination know no bounds."),
  createCharacter("hatshepsut", "Hatshepsut", "Legendary", "Pharaoh", "Tank", 9890, hatshepsut, "Regal and powerful, she defied tradition to build monuments that last eternities. Unbreakable in spirit."),
  createCharacter("theodora", "Empress Theodora", "Legendary", "Empress", "Mage", 9860, theodora, "Cunning and influential, she rose from humble origins to shape an empire with her intellect and magic."),
  createCharacter("maria-theresa", "Maria Theresa", "Legendary", "Archduchess", "Support", 9820, mariaTheresa, "Motherly yet formidable, she balances compassion with strength. A true matriarch of her realm."),

  // Epic - Warriors, Generals, Noble Heroes
  createCharacter("joan-of-arc", "Joan of Arc", "Epic", "Saint Warrior", "Warrior", 8500, joanOfArc, "Pure-hearted and brave, she fights with divine conviction. Her faith makes her unstoppable on the battlefield."),
  createCharacter("tomoe-gozen", "Tomoe Gozen", "Epic", "Samurai", "Assassin", 8450, tomoeGozen, "Swift and deadly, she strikes from the shadows with precision. Honor guides her blade."),
  createCharacter("mulan", "Hua Mulan", "Epic", "General", "Warrior", 8480, mulan, "Courageous and selfless, she disguised herself to protect her family. A true hero in every sense."),
  createCharacter("boudica", "Boudica", "Epic", "Queen Warrior", "Tank", 8420, boudica, "Fierce and vengeful, she stands as an iron wall against oppression. Her rage fuels her strength."),
  createCharacter("grace-omalley", "Grace O'Malley", "Epic", "Pirate Queen", "Archer", 8390, graceOmalley, "Free-spirited and cunning, she rules the seas with skill and charm. Adventure is in her blood."),
  createCharacter("artemisia", "Artemisia I", "Epic", "Naval Commander", "Warrior", 8460, artemisia, "Strategic and bold, she commands respect through tactical genius. The sea itself bends to her will."),
  createCharacter("zenobia", "Zenobia", "Epic", "Queen Warrior", "Tank", 8440, zenobia, "Proud and resilient, she defended her kingdom against empires. An indomitable force."),
  createCharacter("khutulun", "Khutulun", "Epic", "Princess Warrior", "Archer", 8370, khutulun, "Competitive and skilled, she never lost in combat. Her arrows never miss their mark."),
  createCharacter("nakano-takeko", "Nakano Takeko", "Epic", "Onna-musha", "Assassin", 8410, nakanoTakeko, "Honorable and swift, she fights with the grace of falling cherry blossoms and the speed of lightning."),
  createCharacter("laskarina", "Laskarina Bouboulina", "Epic", "Admiral", "Warrior", 8380, laskarina, "Revolutionary and passionate, she fights for freedom with unwavering determination."),
  createCharacter("freydis", "Freydís Eiríksdóttir", "Epic", "Viking Shield-maiden", "Tank", 8430, freydis, "Fearless and wild, she embodies the untamed spirit of the north. Her battle cry echoes across frozen lands."),
  createCharacter("ching-shih", "Ching Shih", "Epic", "Pirate Empress", "Archer", 8400, chingShih, "Ruthless and brilliant, she commanded the largest pirate fleet in history. None challenge her authority."),
  createCharacter("anne-bonny", "Anne Bonny", "Epic", "Pirate", "Assassin", 8360, anneBonny, "Wild and unpredictable, she lives for the thrill of the hunt. Danger is her constant companion."),
  createCharacter("mary-read", "Mary Read", "Epic", "Pirate", "Archer", 8350, maryRead, "Disguised warrior with a sharp eye, she proves herself equal to any man on the high seas."),
  createCharacter("nzinga", "Nzinga of Ndongo", "Epic", "Queen Warrior", "Warrior", 8470, nzinga, "Tactical and fierce, she outsmarted colonial powers for decades. A symbol of resistance."),

  // Rare - Scholars, Artists, Skilled Professionals
  createCharacter("marie-curie", "Marie Curie", "Rare", "Scientist", "Mage", 7200, marieCurie, "Brilliant and dedicated, she unlocked the secrets of radioactivity. Her intellect shines like radium."),
  createCharacter("nightingale", "Florence Nightingale", "Rare", "Nurse", "Support", 7150, nightingale, "Compassionate and tireless, she heals wounds of body and spirit. The lamp she carries lights the darkest hours."),
  createCharacter("ada-lovelace", "Ada Lovelace", "Rare", "Mathematician", "Mage", 7180, adaLovelace, "Visionary and analytical, she saw the future in numbers and code. A pioneer of computation."),
  createCharacter("hypatia", "Hypatia", "Rare", "Philosopher", "Mage", 7220, hypatia, "Wise and eloquent, she taught mathematics and astronomy in ancient times. Her mind transcends eras."),
  createCharacter("hildegard", "Hildegard of Bingen", "Rare", "Abbess", "Support", 7140, hildegard, "Mystical and nurturing, she combines divine visions with healing arts. A true spiritual guide."),
  createCharacter("sappho", "Sappho", "Rare", "Poet", "Mage", 7190, sappho, "Passionate and lyrical, her words weave spells of emotion. Love and beauty flow from her verses."),
  createCharacter("sei-shonagon", "Sei Shonagon", "Rare", "Courtesan Writer", "Support", 7130, seiShonagon, "Witty and observant, she captures life's moments with elegant prose. Her insights are timeless."),
  createCharacter("murasaki", "Murasaki Shikibu", "Rare", "Novelist", "Mage", 7170, murasaki, "Creative and imaginative, she penned the world's first novel. Her stories transport you to another realm."),
  createCharacter("mary-shelley", "Mary Shelley", "Rare", "Author", "Mage", 7160, maryShelley, "Dark and imaginative, she created life through her gothic tales. Her creativity knows no bounds."),
  createCharacter("jane-austen", "Jane Austen", "Rare", "Novelist", "Support", 7120, janeAusten, "Sharp-witted and charming, she dissects society with humor and grace. Her observations are both cutting and kind."),
  createCharacter("emily-dickinson", "Emily Dickinson", "Rare", "Poet", "Mage", 7155, emilyDickinson, "Introspective and profound, she finds magic in solitude. Her words unlock hidden depths of the soul."),
  createCharacter("rosalind-franklin", "Rosalind Franklin", "Rare", "Biophysicist", "Mage", 7195, rosalindFranklin, "Meticulous and brilliant, she revealed the structure of life itself. Her precision is unmatched."),
  createCharacter("hedy-lamarr", "Hedy Lamarr", "Rare", "Actress-Inventor", "Support", 7175, hedyLamarr, "Glamorous and ingenious, she's both a Hollywood star and tech pioneer. Beauty and brains combined."),
  createCharacter("artemisia-gentileschi", "Artemisia Gentileschi", "Rare", "Painter", "Archer", 7165, artemisiaGentileschi, "Passionate and powerful, her art depicts strength and vulnerability. Each brushstroke tells a story."),
  createCharacter("sojourner-truth", "Sojourner Truth", "Rare", "Activist", "Tank", 7185, sojournerTruth, "Courageous and eloquent, she stood tall against injustice. Her voice still echoes with truth."),

  // Common - Activists, Pioneers, Everyday Heroes
  createCharacter("harriet-tubman", "Harriet Tubman", "Common", "Conductor", "Support", 6200, harrietTubman, "Brave and selfless, she led hundreds to freedom. Her compassion saved countless lives."),
  createCharacter("susan-anthony", "Susan B. Anthony", "Common", "Suffragist", "Support", 6180, susanAnthony, "Determined and persistent, she fought tirelessly for equality. Her conviction never wavered."),
  createCharacter("rosa-parks", "Rosa Parks", "Common", "Activist", "Tank", 6190, rosaParks, "Quiet but unyielding, she sparked a revolution by refusing to move. True strength comes from within."),
  createCharacter("mother-teresa", "Mother Teresa", "Common", "Humanitarian", "Support", 6170, motherTeresa, "Kind and devoted, she dedicated her life to the poorest of the poor. Pure compassion personified."),
  createCharacter("amelia-earhart", "Amelia Earhart", "Common", "Aviator", "Archer", 6210, ameliaEarhart, "Adventurous and fearless, she soared where few dared to fly. The sky is never the limit for her."),
  createCharacter("helen-keller", "Helen Keller", "Common", "Author-Activist", "Support", 6160, helenKeller, "Inspiring and resilient, she overcame impossible odds. Her spirit illuminates the darkness."),
  createCharacter("anne-frank", "Anne Frank", "Common", "Diarist", "Support", 6150, anneFrank, "Hopeful and innocent, even in the darkest times. Her words remind us of humanity's light."),
  createCharacter("malala", "Malala Yousafzai", "Common", "Activist", "Mage", 6220, malala, "Brave and outspoken, she fights for education against all odds. Her voice empowers millions."),
  createCharacter("frida-kahlo", "Frida Kahlo", "Common", "Artist", "Mage", 6195, fridaKahlo, "Vibrant and passionate, she painted her pain into beauty. Every scar tells a story of survival."),
  createCharacter("sacagawea", "Sacagawea", "Common", "Guide", "Archer", 6205, sacagawea, "Resourceful and brave, she led explorers through uncharted lands. A pathfinder in every sense."),
  createCharacter("pocahontas", "Pocahontas", "Common", "Peacemaker", "Support", 6175, pocahontas, "Gentle and diplomatic, she bridged two worlds. Her kindness brought understanding."),
  
  // Additional characters with placeholder images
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
