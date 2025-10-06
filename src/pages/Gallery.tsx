import { useState } from "react";
import Navigation from "@/components/Navigation";
import CharacterCard, { Character, Rarity } from "@/components/CharacterCard";
import { Button } from "@/components/ui/button";
import { historicalCharacters } from "@/data/historicalCharacters";

const Gallery = () => {
  const [filter, setFilter] = useState<Rarity | "All">("All");

  const filteredCharacters = filter === "All"
    ? historicalCharacters
    : historicalCharacters.filter(char => char.rarity === filter);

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
