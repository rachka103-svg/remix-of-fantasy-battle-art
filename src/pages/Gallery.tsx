import { useState } from "react";
import Navigation from "@/components/Navigation";
import CharacterCard from "@/components/CharacterCard";
import CharacterDetail from "@/components/CharacterDetail";
import { FullscreenCardView } from "@/components/FullscreenCardView";
import { EvolutionModal } from "@/components/EvolutionModal";
import { EnhancementModal } from "@/components/EnhancementModal";
import { AIAssetEditor } from "@/components/AIAssetEditor";
import { Button } from "@/components/ui/button";
import { Character, Rarity } from "@/types/character";
import { historicalCharacters } from "@/data/historicalCharacters";
import { toast } from "sonner";
import { Wand2, Eye } from "lucide-react";

const Gallery = () => {
  const [filter, setFilter] = useState<Rarity | "All">("All");
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [fullscreenCharacter, setFullscreenCharacter] = useState<Character | null>(null);
  const [evolutionCharacter, setEvolutionCharacter] = useState<Character | null>(null);
  const [enhancementCharacter, setEnhancementCharacter] = useState<Character | null>(null);
  const [showAIEditor, setShowAIEditor] = useState(false);
  const [aiEditMode, setAIEditMode] = useState<"generate" | "edit">("generate");

  const filteredCharacters = filter === "All"
    ? historicalCharacters
    : historicalCharacters.filter(char => char.rarity === filter);

  const handleLevelUp = () => {
    toast.success("Level up feature coming soon!");
  };

  const handleEquip = (slot: "weapon" | "armor" | "accessory") => {
    toast.info(`Equipment management for ${slot} coming soon!`);
  };

  const handleEvolve = (characterId: string) => {
    toast.success("Character evolved!");
    setEvolutionCharacter(null);
  };

  const handleEnhance = (characterId: string, materials?: { [key: string]: number }, sacrificeCards?: Character[]) => {
    if (materials) {
      toast.success("Character enhanced with materials!");
    } else if (sacrificeCards && sacrificeCards.length > 0) {
      toast.success(`Character enhanced by sacrificing ${sacrificeCards.length} cards!`);
    }
    setEnhancementCharacter(null);
  };

  const handleImageGenerated = (imageUrl: string) => {
    toast.success("New character art generated!");
  };

  return (
    <div className="min-h-screen pt-16 pb-8">
      <Navigation />
      
      <div className="container mx-auto px-4 py-6">
        <div className="text-center mb-6">
          <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent animate-shimmer drop-shadow-lg">
            Character Collection
          </h1>
          <p className="text-muted-foreground text-lg">
            Browse and manage your powerful heroines
          </p>
        </div>
        
        <div className="flex flex-wrap justify-center gap-3 mb-6">
          <Button
            onClick={() => {
              setAIEditMode("generate");
              setShowAIEditor(true);
            }}
            className="anime-button bg-gradient-to-r from-primary to-secondary"
          >
            <Wand2 className="w-4 h-4 mr-2" />
            Generate Character
          </Button>
          {(["All", "Legendary", "Epic", "Rare", "Common"] as const).map((rarity) => (
            <Button
              key={rarity}
              variant={filter === rarity ? "default" : "outline"}
              onClick={() => setFilter(rarity)}
              className={filter === rarity ? "glow-primary" : ""}
            >
              {rarity}
            </Button>
          ))}
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
          {filteredCharacters.map((character) => (
            <div key={character.id} className="relative group">
              <CharacterCard 
                character={character}
                onClick={() => setSelectedCharacter(character)}
              />
              <Button
                size="icon"
                variant="secondary"
                className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  setFullscreenCharacter(character);
                }}
              >
                <Eye className="w-4 h-4" />
              </Button>
            </div>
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

      <FullscreenCardView
        character={fullscreenCharacter}
        isOpen={!!fullscreenCharacter}
        onClose={() => setFullscreenCharacter(null)}
        onEnhance={() => {
          if (fullscreenCharacter) {
            setEnhancementCharacter(fullscreenCharacter);
            setFullscreenCharacter(null);
          }
        }}
        onEvolve={() => {
          if (fullscreenCharacter) {
            setEvolutionCharacter(fullscreenCharacter);
            setFullscreenCharacter(null);
          }
        }}
        onEditWithAI={() => {
          setAIEditMode("edit");
          setShowAIEditor(true);
        }}
      />

      {evolutionCharacter && (
        <EvolutionModal
          character={evolutionCharacter}
          isOpen={true}
          onClose={() => setEvolutionCharacter(null)}
          onEvolve={handleEvolve}
        />
      )}

      {enhancementCharacter && (
        <EnhancementModal
          character={enhancementCharacter}
          isOpen={true}
          onClose={() => setEnhancementCharacter(null)}
          onEnhance={handleEnhance}
          availableCharacters={historicalCharacters}
          materials={{
            "Enhancement Stones": 50,
            "Gold Coins": 1000,
            "Skill Books": 5,
          }}
        />
      )}

      <AIAssetEditor
        isOpen={showAIEditor}
        onClose={() => setShowAIEditor(false)}
        mode={aiEditMode}
        currentImageUrl={fullscreenCharacter?.image}
        onImageGenerated={handleImageGenerated}
      />
    </div>
  );
};

export default Gallery;
