import { Character } from "@/components/CharacterCard";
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

export const historicalCharacters: Character[] = [
  // Legendary - Emperors, Queens, Supreme Rulers
  { id: "h1", name: "Cleopatra VII", rarity: "Legendary", class: "Mage", power: 9950, image: cleopatra },
  { id: "h2", name: "Wu Zetian", rarity: "Legendary", class: "Warrior", power: 9900, image: wuZetian },
  { id: "h3", name: "Elizabeth I", rarity: "Legendary", class: "Support", power: 9850, image: elizabeth },
  { id: "h4", name: "Catherine the Great", rarity: "Legendary", class: "Tank", power: 9920, image: catherine },
  { id: "h5", name: "Nefertiti", rarity: "Legendary", class: "Mage", power: 9880, image: nefertiti },
  { id: "h6", name: "Queen Victoria", rarity: "Legendary", class: "Support", power: 9800, image: charLegendary1 },
  { id: "h7", name: "Isabella I", rarity: "Legendary", class: "Warrior", power: 9840, image: charLegendary1 },
  { id: "h8", name: "Hatshepsut", rarity: "Legendary", class: "Tank", power: 9890, image: charLegendary1 },
  { id: "h9", name: "Empress Theodora", rarity: "Legendary", class: "Mage", power: 9860, image: charLegendary1 },
  { id: "h10", name: "Maria Theresa", rarity: "Legendary", class: "Support", power: 9820, image: charLegendary1 },

  // Epic - Warriors, Generals, Noble Heroes
  { id: "h11", name: "Joan of Arc", rarity: "Epic", class: "Warrior", power: 8500, image: joanOfArc },
  { id: "h12", name: "Tomoe Gozen", rarity: "Epic", class: "Assassin", power: 8450, image: tomoeGozen },
  { id: "h13", name: "Hua Mulan", rarity: "Epic", class: "Warrior", power: 8480, image: mulan },
  { id: "h14", name: "Boudica", rarity: "Epic", class: "Tank", power: 8420, image: charEpic1 },
  { id: "h15", name: "Grace O'Malley", rarity: "Epic", class: "Archer", power: 8390, image: charEpic1 },
  { id: "h16", name: "Artemisia I", rarity: "Epic", class: "Warrior", power: 8460, image: charEpic1 },
  { id: "h17", name: "Zenobia", rarity: "Epic", class: "Tank", power: 8440, image: charEpic1 },
  { id: "h18", name: "Khutulun", rarity: "Epic", class: "Archer", power: 8370, image: charEpic1 },
  { id: "h19", name: "Nakano Takeko", rarity: "Epic", class: "Assassin", power: 8410, image: charEpic1 },
  { id: "h20", name: "Laskarina Bouboulina", rarity: "Epic", class: "Warrior", power: 8380, image: charEpic1 },
  { id: "h21", name: "Freydís Eiríksdóttir", rarity: "Epic", class: "Tank", power: 8430, image: charEpic1 },
  { id: "h22", name: "Ching Shih", rarity: "Epic", class: "Archer", power: 8400, image: charEpic1 },
  { id: "h23", name: "Anne Bonny", rarity: "Epic", class: "Assassin", power: 8360, image: charEpic1 },
  { id: "h24", name: "Mary Read", rarity: "Epic", class: "Archer", power: 8350, image: charEpic1 },
  { id: "h25", name: "Nzinga of Ndongo", rarity: "Epic", class: "Warrior", power: 8470, image: charEpic1 },

  // Rare - Scholars, Artists, Skilled Professionals
  { id: "h26", name: "Marie Curie", rarity: "Rare", class: "Mage", power: 7200, image: marieCurie },
  { id: "h27", name: "Florence Nightingale", rarity: "Rare", class: "Support", power: 7150, image: nightingale },
  { id: "h28", name: "Ada Lovelace", rarity: "Rare", class: "Mage", power: 7180, image: charRare1 },
  { id: "h29", name: "Hypatia", rarity: "Rare", class: "Mage", power: 7220, image: charRare1 },
  { id: "h30", name: "Hildegard of Bingen", rarity: "Rare", class: "Support", power: 7140, image: charRare1 },
  { id: "h31", name: "Sappho", rarity: "Rare", class: "Mage", power: 7190, image: charRare1 },
  { id: "h32", name: "Sei Shonagon", rarity: "Rare", class: "Support", power: 7130, image: charRare1 },
  { id: "h33", name: "Murasaki Shikibu", rarity: "Rare", class: "Mage", power: 7170, image: charRare1 },
  { id: "h34", name: "Mary Shelley", rarity: "Rare", class: "Mage", power: 7160, image: charRare1 },
  { id: "h35", name: "Jane Austen", rarity: "Rare", class: "Support", power: 7120, image: charRare1 },
  { id: "h36", name: "Emily Dickinson", rarity: "Rare", class: "Mage", power: 7155, image: charRare1 },
  { id: "h37", name: "Rosalind Franklin", rarity: "Rare", class: "Mage", power: 7195, image: charRare1 },
  { id: "h38", name: "Hedy Lamarr", rarity: "Rare", class: "Support", power: 7175, image: charRare1 },
  { id: "h39", name: "Artemisia Gentileschi", rarity: "Rare", class: "Archer", power: 7165, image: charRare1 },
  { id: "h40", name: "Sojourner Truth", rarity: "Rare", class: "Tank", power: 7185, image: charRare1 },

  // Common - Activists, Pioneers, Everyday Heroes
  { id: "h41", name: "Harriet Tubman", rarity: "Common", class: "Support", power: 6200, image: charRare1 },
  { id: "h42", name: "Susan B. Anthony", rarity: "Common", class: "Support", power: 6180, image: charRare1 },
  { id: "h43", name: "Rosa Parks", rarity: "Common", class: "Tank", power: 6190, image: charRare1 },
  { id: "h44", name: "Mother Teresa", rarity: "Common", class: "Support", power: 6170, image: charRare1 },
  { id: "h45", name: "Amelia Earhart", rarity: "Common", class: "Archer", power: 6210, image: charRare1 },
  { id: "h46", name: "Helen Keller", rarity: "Common", class: "Support", power: 6160, image: charRare1 },
  { id: "h47", name: "Anne Frank", rarity: "Common", class: "Support", power: 6150, image: charRare1 },
  { id: "h48", name: "Malala Yousafzai", rarity: "Common", class: "Mage", power: 6220, image: charRare1 },
  { id: "h49", name: "Frida Kahlo", rarity: "Common", class: "Mage", power: 6195, image: charRare1 },
  { id: "h50", name: "Sacagawea", rarity: "Common", class: "Archer", power: 6205, image: charRare1 },
  { id: "h51", name: "Pocahontas", rarity: "Common", class: "Support", power: 6175, image: charRare1 },
  { id: "h52", name: "Yaa Asantewaa", rarity: "Common", class: "Warrior", power: 6215, image: charRare1 },
  { id: "h53", name: "Emmeline Pankhurst", rarity: "Common", class: "Tank", power: 6185, image: charRare1 },
  { id: "h54", name: "Simone de Beauvoir", rarity: "Common", class: "Mage", power: 6165, image: charRare1 },
  { id: "h55", name: "Wangari Maathai", rarity: "Common", class: "Support", power: 6155, image: charRare1 },
  { id: "h56", name: "Rigoberta Menchú", rarity: "Common", class: "Support", power: 6145, image: charRare1 },
  { id: "h57", name: "Aung San Suu Kyi", rarity: "Common", class: "Tank", power: 6175, image: charRare1 },
  { id: "h58", name: "Benazir Bhutto", rarity: "Common", class: "Warrior", power: 6190, image: charRare1 },
  { id: "h59", name: "Indira Gandhi", rarity: "Common", class: "Tank", power: 6200, image: charRare1 },
  { id: "h60", name: "Golda Meir", rarity: "Common", class: "Warrior", power: 6185, image: charRare1 },
  { id: "h61", name: "Margaret Thatcher", rarity: "Common", class: "Tank", power: 6195, image: charRare1 },
  { id: "h62", name: "Eleanor Roosevelt", rarity: "Common", class: "Support", power: 6170, image: charRare1 },
];
