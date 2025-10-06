import { useState } from "react";
import Navigation from "@/components/Navigation";
import CharacterCard, { Character, Rarity } from "@/components/CharacterCard";
import { Button } from "@/components/ui/button";
import charLegendary1 from "@/assets/char-legendary-1.jpg";
import charEpic1 from "@/assets/char-epic-1.jpg";
import charRare1 from "@/assets/char-rare-1.jpg";

const mockCharacters: Character[] = [
  {
    id: "1",
    name: "Valkyrie Queen",
    rarity: "Legendary",
    class: "Warrior",
    power: 9850,
    image: charLegendary1,
  },
  {
    id: "2",
    name: "Arcane Mage",
    rarity: "Epic",
    class: "Mage",
    power: 8200,
    image: charEpic1,
  },
  {
    id: "3",
    name: "Forest Ranger",
    rarity: "Rare",
    class: "Archer",
    power: 6500,
    image: charRare1,
  },
  {
    id: "4",
    name: "Shadow Assassin",
    rarity: "Epic",
    class: "Assassin",
    power: 8100,
    image: charEpic1,
  },
  {
    id: "5",
    name: "Divine Paladin",
    rarity: "Legendary",
    class: "Tank",
    power: 9950,
    image: charLegendary1,
  },
  {
    id: "6",
    name: "Storm Caller",
    rarity: "Rare",
    class: "Mage",
    power: 6800,
    image: charRare1,
  },
];

const Gallery = () => {
  const [filter, setFilter] = useState<Rarity | "All">("All");

  const filteredCharacters = filter === "All"
    ? mockCharacters
    : mockCharacters.filter(char => char.rarity === filter);

  return (
    <div className="min-h-screen pt-16">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 gradient-primary bg-clip-text text-transparent">
            Character Gallery
          </h1>
          <p className="text-muted-foreground">
            Browse and collect powerful heroines
          </p>
        </div>
        
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {(["All", "Legendary", "Epic", "Rare", "Common"] as const).map((rarity) => (
            <Button
              key={rarity}
              variant={filter === rarity ? "default" : "outline"}
              onClick={() => setFilter(rarity)}
              size="sm"
            >
              {rarity}
            </Button>
          ))}
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredCharacters.map((character) => (
            <CharacterCard key={character.id} character={character} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Gallery;
