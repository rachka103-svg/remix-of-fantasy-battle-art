import { useState } from "react";
import Navigation from "@/components/Navigation";
import CharacterCard from "@/components/CharacterCard";
import CharacterDetail from "@/components/CharacterDetail";
import { Button } from "@/components/ui/button";
import { Character, Rarity } from "@/types/character";
import { historicalCharacters } from "@/data/historicalCharacters";
import { toast } from "sonner";

const Gallery = () => {
  const [filter, setFilter] = useState<Rarity | "All">("All");
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);

  const filteredCharacters = filter === "All"
    ? historicalCharacters
    : historicalCharacters.filter(char => char.rarity === filter);

  const handleLevelUp = () => {
    toast.success("Level up feature coming soon!");
  };

  const handleEquip = (slot: "weapon" | "armor" | "accessory") => {
    toast.info(`Equipment management for ${slot} coming soon!`);
  };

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
            <CharacterCard 
              key={character.id} 
              character={character}
              onClick={() => setSelectedCharacter(character)}
            />
          ))}
        </div>
      </div>

      {selectedCharacter && (
        <CharacterDetail
          character={selectedCharacter}
          onLevelUp={handleLevelUp}
          onEquip={handleEquip}
          onClose={() => setSelectedCharacter(null)}
        />
      )}
    </div>
  );
};

export default Gallery;
