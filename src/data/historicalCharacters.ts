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

// New Mythological & Historical Heroes
import medusa from "@/assets/heroes/medusa.jpg";
import morgana from "@/assets/heroes/morgana.jpg";
import valkyrie from "@/assets/heroes/valkyrie.jpg";
import athena from "@/assets/heroes/athena.jpg";
import guinevere from "@/assets/heroes/guinevere.jpg";
import kaguya from "@/assets/heroes/kaguya.jpg";
import artemis from "@/assets/heroes/artemis.jpg";
import scheherazade from "@/assets/heroes/scheherazade.jpg";
import isolde from "@/assets/heroes/isolde.jpg";
import bastet from "@/assets/heroes/bastet.jpg";
import banshee from "@/assets/heroes/banshee.jpg";
import circe from "@/assets/heroes/circe.jpg";
import huaMulan from "@/assets/heroes/hua-mulan.jpg";
import scathach from "@/assets/heroes/scathach.jpg";
import nephthys from "@/assets/heroes/nephthys.jpg";
import ishtar from "@/assets/heroes/ishtar.jpg";
import yukiOnna from "@/assets/heroes/yuki-onna.jpg";
import hestia from "@/assets/heroes/hestia.jpg";
import rhiannon from "@/assets/heroes/rhiannon.jpg";
import juno from "@/assets/heroes/juno.jpg";
import andromeda from "@/assets/heroes/andromeda.jpg";
import persephone from "@/assets/heroes/persephone.jpg";
import lysistrata from "@/assets/heroes/lysistrata.jpg";
import freya from "@/assets/heroes/freya.jpg";
import maeve from "@/assets/heroes/maeve.jpg";
import daji from "@/assets/heroes/daji.jpg";
import selene from "@/assets/heroes/selene.jpg";
import amaterasu from "@/assets/heroes/amaterasu.jpg";
import lilith from "@/assets/heroes/lilith.jpg";
import brigid from "@/assets/heroes/brigid.jpg";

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
  
  // New Legendary Mythological Heroes
  createCharacter("medusa", "Medusa", "Legendary", "Gorgon", "Mage", 9980, medusa, "Cursed beauty with deadly power, her gaze turns enemies to stone. Misunderstood and powerful beyond measure."),
  createCharacter("athena", "Athena", "Legendary", "Goddess of Wisdom", "Tank", 9970, athena, "Strategic and wise, she protects with both intellect and aegis. Victory follows her counsel."),
  createCharacter("amaterasu", "Amaterasu", "Legendary", "Sun Goddess", "Mage", 9960, amaterasu, "Radiant and divine, her light banishes all darkness. The heavens themselves bow to her brilliance."),
  createCharacter("freya", "Freya", "Legendary", "Goddess of Love & War", "Warrior", 9940, freya, "Beautiful and fierce, she commands both passion and battle. Love and valor are her gifts."),
  createCharacter("lilith", "Lilith", "Legendary", "First Woman", "Mage", 9930, lilith, "Independent and powerful, she refuses to be controlled. Dark magic flows through her veins."),

  // Epic Mythological Heroes
  createCharacter("morgana", "Morgana le Fay", "Epic", "Enchantress", "Mage", 8520, morgana, "Mysterious sorceress wielding ancient magic. Her spells can reshape reality itself."),
  createCharacter("valkyrie", "Valkyrie", "Epic", "Chooser of the Slain", "Warrior", 8510, valkyrie, "Divine warrior who escorts heroes to Valhalla. Honor and glory guide her blade."),
  createCharacter("guinevere", "Guinevere", "Epic", "Queen of Camelot", "Support", 8490, guinevere, "Regal and compassionate, she embodies courtly grace. Her presence inspires knights to greatness."),
  createCharacter("artemis", "Artemis", "Epic", "Goddess of the Hunt", "Archer", 8500, artemis, "Wild and untamed, she never misses her target. The forest is her domain."),
  createCharacter("ishtar", "Ishtar", "Epic", "Queen of Heaven", "Warrior", 8485, ishtar, "Radiant goddess of love and war. Beauty and ferocity walk hand in hand."),
  createCharacter("persephone", "Persephone", "Epic", "Queen of the Underworld", "Mage", 8475, persephone, "Dual nature of spring and death. Life and darkness flow from her touch."),
  createCharacter("freydis", "Freydís Eiríksdóttir", "Epic", "Viking Shield-maiden", "Tank", 8465, freydis, "Fearless and wild, she embodies the untamed spirit of the north."),
  createCharacter("scathach", "Scáthach", "Epic", "Warrior Trainer", "Warrior", 8455, scathach, "Legendary Celtic warrior who trains heroes. Her spear technique is unmatched."),
  createCharacter("maeve", "Queen Medb", "Epic", "Irish Warrior Queen", "Tank", 8445, maeve, "Fierce and commanding, she leads armies with unbreakable will. Power is her birthright."),
  createCharacter("circe", "Circe", "Epic", "Sorceress", "Mage", 8435, circe, "Enchantress of transformation, she bends reality to her whims. Beware her potions."),

  // Rare Mythological & Cultural Heroes
  createCharacter("kaguya", "Kaguya-hime", "Rare", "Moon Princess", "Mage", 7235, kaguya, "Ethereal beauty from the moon. Her celestial magic transcends mortal understanding."),
  createCharacter("scheherazade", "Scheherazade", "Rare", "Storyteller", "Support", 7225, scheherazade, "Clever and enchanting, she weaves tales that captivate and enthrall. Words are her weapon."),
  createCharacter("isolde", "Isolde", "Rare", "Irish Princess", "Support", 7215, isolde, "Tragic beauty of legendary romance. Her love inspires poetry across ages."),
  createCharacter("bastet", "Bastet", "Rare", "Cat Goddess", "Assassin", 7245, bastet, "Playful yet deadly, she protects with feline grace. Joy and justice in balance."),
  createCharacter("banshee", "Banshee", "Rare", "Spirit Herald", "Mage", 7205, banshee, "Ghostly messenger of fate. Her wail foretells destiny's approach."),
  createCharacter("hua-mulan", "Hua Mulan", "Rare", "Legendary Warrior", "Warrior", 7240, huaMulan, "Brave warrior who fought disguised as a man. Honor and duty above all."),
  createCharacter("nephthys", "Nephthys", "Rare", "Egyptian Goddess", "Support", 7230, nephthys, "Protector goddess of the dead. Her wings shelter lost souls."),
  createCharacter("yuki-onna", "Yuki-onna", "Rare", "Snow Woman", "Mage", 7210, yukiOnna, "Ethereal spirit of winter. Beauty as cold and deadly as ice."),
  createCharacter("rhiannon", "Rhiannon", "Rare", "Welsh Goddess", "Support", 7220, rhiannon, "Mystical goddess riding through mist. Magic and horses are her domain."),
  createCharacter("andromeda", "Andromeda", "Rare", "Constellation Princess", "Mage", 7200, andromeda, "Chained princess freed by destiny. Starlight guides her path."),
  createCharacter("daji", "Daji", "Rare", "Fox Spirit", "Assassin", 7250, daji, "Seductive nine-tailed fox. Beauty masks deadly cunning."),
  createCharacter("selene", "Selene", "Rare", "Moon Goddess", "Mage", 7195, selene, "Gentle goddess of moonlight. Her silver glow illuminates the night."),

  // Common Mythological Heroes
  createCharacter("hestia", "Hestia", "Common", "Goddess of Hearth", "Support", 6230, hestia, "Warm and comforting, she tends the sacred flame. Home and family are her domain."),
  createCharacter("juno", "Juno", "Common", "Queen of Gods", "Tank", 6225, juno, "Regal and protective, she guards marriage and family. Majesty personified."),
  createCharacter("lysistrata", "Lysistrata", "Common", "Peacemaker", "Support", 6215, lysistrata, "Clever diplomat who ended war with wit. Peace through unconventional means."),
  createCharacter("brigid", "Brigid", "Common", "Celtic Goddess", "Support", 6235, brigid, "Triple goddess of healing, smithing, and poetry. Creative fire burns within."),
  
  // Additional Legendary Norse & Mythological Heroes (New 50 cards)
  createCharacter("hel", "Hel", "Legendary", "Queen of the Dead", "Tank", 9910, charRare1, "Half-living, half-dead ruler of Niflheim. Death itself bows to her command."),
  createCharacter("frigg", "Frigg", "Legendary", "All-Mother", "Support", 9895, charRare1, "Wise queen of Asgard who knows all fates. Her foresight shapes destinies."),
  createCharacter("skadi", "Skadi", "Legendary", "Winter Huntress", "Archer", 9885, charRare1, "Fierce goddess of winter and the hunt. Vengeance drives her frozen arrows."),
  createCharacter("ereshkigal", "Ereshkigal", "Legendary", "Queen of Kur", "Mage", 9900, charRare1, "Mesopotamian ruler of the underworld. Ancient darkness flows through her."),
  createCharacter("inanna", "Inanna", "Legendary", "Queen of Heaven", "Warrior", 9915, charRare1, "Sumerian goddess of love and war. Desire and destruction in perfect balance."),
  
  createCharacter("hera", "Hera", "Epic", "Queen of Olympus", "Tank", 8465, charRare1, "Majestic and powerful, she rules beside Zeus. Her wrath is legendary."),
  createCharacter("demeter", "Demeter", "Epic", "Harvest Goddess", "Support", 8455, charRare1, "Nurturing mother of the earth. Life blooms wherever she walks."),
  createCharacter("hecate", "Hecate", "Epic", "Goddess of Magic", "Mage", 8495, charRare1, "Mistress of crossroads and witchcraft. Triple-formed keeper of ancient secrets."),
  createCharacter("sekhmet", "Sekhmet", "Epic", "Lioness Warrior", "Warrior", 8505, charRare1, "Fearsome Egyptian war goddess. Her rage consumes armies."),
  createCharacter("morrigan", "The Morrigan", "Epic", "Phantom Queen", "Assassin", 8515, charRare1, "Celtic goddess of war and fate. Crows follow her into battle."),
  createCharacter("sedna", "Sedna", "Epic", "Sea Mother", "Mage", 8445, charRare1, "Inuit goddess of the ocean depths. Marine life obeys her will."),
  createCharacter("oya", "Oya", "Epic", "Storm Goddess", "Warrior", 8475, charRare1, "Yoruba goddess of winds and transformation. Tempests dance at her command."),
  createCharacter("pele", "Pele", "Epic", "Volcano Goddess", "Mage", 8490, charRare1, "Hawaiian goddess of fire and volcanoes. Lava flows through her veins."),
  createCharacter("kali", "Kali", "Epic", "Destroyer Goddess", "Assassin", 8525, charRare1, "Hindu goddess of time and destruction. Death and rebirth are her gifts."),
  createCharacter("durga", "Durga", "Epic", "Warrior Goddess", "Warrior", 8510, charRare1, "Invincible protector who rides a tiger. Evil trembles before her."),
  createCharacter("chang-e", "Chang'e", "Epic", "Moon Goddess", "Mage", 8435, charRare1, "Chinese lunar deity of immortality. She dances among the stars."),
  createCharacter("nuwa", "Nüwa", "Epic", "Creator Goddess", "Support", 8450, charRare1, "Ancient creator who mended the sky. Life itself flows from her hands."),
  createCharacter("ran", "Rán", "Epic", "Sea Goddess", "Assassin", 8395, charRare1, "Norse goddess who claims drowned sailors. The deep is her domain."),
  createCharacter("idun", "Iðunn", "Epic", "Keeper of Youth", "Support", 8385, charRare1, "Guardian of golden apples of immortality. Eternal youth is her gift."),
  createCharacter("sif", "Sif", "Epic", "Golden-Haired", "Warrior", 8465, charRare1, "Thor's wife with hair of pure gold. Beauty and strength intertwined."),
  
  createCharacter("ariadne", "Ariadne", "Rare", "Labyrinth Princess", "Support", 7210, charRare1, "Wise princess who conquered the maze. Her thread guides the lost."),
  createCharacter("echo", "Echo", "Rare", "Voice Nymph", "Mage", 7205, charRare1, "Cursed to repeat others' words. Her voice holds trapped magic."),
  createCharacter("pandora", "Pandora", "Rare", "First Woman", "Mage", 7285, charRare1, "Curious bearer of the forbidden box. Hope remains within her."),
  createCharacter("medea", "Medea", "Rare", "Witch Princess", "Mage", 7295, charRare1, "Powerful sorceress driven by passion. Love and revenge fuel her spells."),
  createCharacter("penelope", "Penelope", "Rare", "Faithful Queen", "Support", 7200, charRare1, "Patient wife who outwitted suitors. Loyalty is her greatest strength."),
  createCharacter("psyche", "Psyche", "Rare", "Soul Incarnate", "Support", 7220, charRare1, "Mortal beauty who became immortal. Love transcended impossible trials."),
  createCharacter("helen", "Helen of Troy", "Rare", "Face That Launched Ships", "Mage", 7300, charRare1, "Legendary beauty who sparked wars. Her allure is supernatural."),
  createCharacter("atalanta", "Atalanta", "Rare", "Swift Huntress", "Archer", 7290, charRare1, "Fastest mortal, raised by bears. None can outrun her arrows."),
  createCharacter("cassandra", "Cassandra", "Rare", "Cursed Prophet", "Mage", 7235, charRare1, "Seer whose truths are never believed. Tragedy follows her visions."),
  createCharacter("electra", "Electra", "Rare", "Vengeful Princess", "Assassin", 7275, charRare1, "Driven by vengeance for her father. Justice is her obsession."),
  createCharacter("arachne", "Arachne", "Rare", "Spider Weaver", "Assassin", 7265, charRare1, "Masterful weaver transformed to spider. Her threads ensnare all."),
  createCharacter("eris", "Eris", "Rare", "Goddess of Discord", "Mage", 7280, charRare1, "Sower of chaos and strife. Conflict blooms in her wake."),
  createCharacter("nemesis", "Nemesis", "Rare", "Divine Retribution", "Warrior", 7285, charRare1, "Goddess who balances the scales. Hubris meets its match in her."),
  createCharacter("nike", "Nike", "Rare", "Victory Personified", "Support", 7270, charRare1, "Winged goddess who grants triumph. Champions seek her blessing."),
  createCharacter("tyche", "Tyche", "Rare", "Lady Luck", "Support", 7240, charRare1, "Fickle goddess of fortune. Fate turns on her whims."),
  createCharacter("eos", "Eos", "Rare", "Dawn Goddess", "Mage", 7250, charRare1, "Rosy-fingered bringer of morning. Each sunrise is her canvas."),
  createCharacter("nyx", "Nyx", "Rare", "Night Primordial", "Mage", 7295, charRare1, "Ancient mother of night. Even gods fear her darkness."),
  createCharacter("gaia-goddess", "Gaia", "Rare", "Earth Mother", "Tank", 7300, charRare1, "Primordial earth herself. All life springs from her embrace."),
  createCharacter("thetis", "Thetis", "Rare", "Sea Nymph", "Support", 7230, charRare1, "Shapeshifting goddess, mother of Achilles. The ocean bends to her."),
  createCharacter("calypso", "Calypso", "Rare", "Island Enchantress", "Mage", 7255, charRare1, "Immortal nymph who detains heroes. Time stops on her island."),
  createCharacter("aurora", "Aurora", "Rare", "Northern Lights", "Mage", 7245, charRare1, "Goddess of the dawn and aurora. The sky dances with her colors."),
  createCharacter("luna", "Luna", "Rare", "Moon Personified", "Support", 7235, charRare1, "Roman embodiment of the moon. Silver light guides her path."),
  createCharacter("venus", "Venus", "Rare", "Love Goddess", "Support", 7260, charRare1, "Roman goddess of beauty and desire. Hearts bend to her will."),
  createCharacter("diana", "Diana", "Rare", "Roman Huntress", "Archer", 7275, charRare1, "Virgin goddess of the hunt and moon. Wild and untouchable."),
  createCharacter("minerva", "Minerva", "Rare", "Wisdom Goddess", "Mage", 7280, charRare1, "Roman goddess of wisdom and strategy. Knowledge is her weapon."),
  createCharacter("vesta", "Vesta", "Rare", "Hearth Virgin", "Support", 7225, charRare1, "Sacred keeper of the eternal flame. Purity and devotion personified."),
  createCharacter("proserpina", "Proserpina", "Rare", "Spring Queen", "Mage", 7240, charRare1, "Roman queen of the underworld. Life and death in harmony."),
  createCharacter("fortuna", "Fortuna", "Rare", "Wheel of Fortune", "Support", 7250, charRare1, "Goddess of luck and fate. Her wheel determines all destinies."),
  createCharacter("bellona", "Bellona", "Rare", "War Goddess", "Warrior", 7290, charRare1, "Roman goddess of war and conquest. Battle is her prayer."),
  createCharacter("flora", "Flora", "Rare", "Spring Goddess", "Support", 7215, charRare1, "Goddess of flowers and spring. Beauty blooms wherever she steps."),
];
