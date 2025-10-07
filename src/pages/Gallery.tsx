import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import CharacterCard from "@/components/CharacterCard";
import CharacterDetail from "@/components/CharacterDetail";
import { FullscreenCardView } from "@/components/FullscreenCardView";
import { EvolutionModal } from "@/components/EvolutionModal";
import { EnhancementModal } from "@/components/EnhancementModal";
import { AIAssetEditor } from "@/components/AIAssetEditor";
import { PortraitRegenerationModal } from "@/components/PortraitRegenerationModal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Character, Rarity } from "@/types/character";
import { historicalCharacters } from "@/data/historicalCharacters";
import { usePlayerInventory } from "@/hooks/usePlayerInventory";
import { toast } from "sonner";
import { Wand2, Eye, Coins, Lock, CheckCircle, RefreshCw } from "lucide-react";
import { getRegeneratedPortrait } from "@/utils/regenerateAllPortraits";

const Gallery = () => {
  const [filter, setFilter] = useState<Rarity | "All">("All");
  const [ownershipFilter, setOwnershipFilter] = useState<"All" | "Owned" | "Unowned">("All");
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [fullscreenCharacter, setFullscreenCharacter] = useState<Character | null>(null);
  const [evolutionCharacter, setEvolutionCharacter] = useState<Character | null>(null);
  const [enhancementCharacter, setEnhancementCharacter] = useState<Character | null>(null);
  const [showAIEditor, setShowAIEditor] = useState(false);
  const [aiEditMode, setAIEditMode] = useState<"generate" | "edit">("generate");
  const [showRegenerationModal, setShowRegenerationModal] = useState(false);
  const [portraitUpdateTrigger, setPortraitUpdateTrigger] = useState(0);
  
  const { inventory, addCard, removeCard, addMaterials, removeMaterials, hasCard, evolveCard, enhanceCard, getDuplicates } = usePlayerInventory();

  // Apply regenerated portraits to characters - re-run when portraits change
  useEffect(() => {
    // Trigger re-render when portraits are updated
  }, [portraitUpdateTrigger]);

  const charactersWithUpdatedPortraits = historicalCharacters.map(char => {
    const regeneratedPortrait = getRegeneratedPortrait(char.id);
    return regeneratedPortrait ? { ...char, image: regeneratedPortrait } : char;
  });


  const filteredByRarity = filter === "All"
    ? charactersWithUpdatedPortraits
    : charactersWithUpdatedPortraits.filter(char => char.rarity === filter);

  const filteredCharacters = ownershipFilter === "All"
    ? filteredByRarity
    : ownershipFilter === "Owned"
    ? filteredByRarity.filter(char => hasCard(char.id))
    : filteredByRarity.filter(char => !hasCard(char.id));

  const handleRegenerationComplete = (updatedPortraits: Map<string, string>) => {
    setPortraitUpdateTrigger(prev => prev + 1);
    toast.success(`Successfully regenerated ${updatedPortraits.size} portraits!`);
  };

  const handleLevelUp = () => {
    toast.success("Level up feature coming soon!");
  };

  const handleEquip = (slot: "weapon" | "armor" | "accessory") => {
    toast.info(`Equipment management for ${slot} coming soon!`);
  };

  const handleEvolve = (instanceId: string, fodderInstanceIds: string[]) => {
    evolveCard(instanceId, fodderInstanceIds);
    setEvolutionCharacter(null);
    toast.success("Evolution complete! All stats permanently increased!");
  };

  const handleEnhance = (instanceId: string) => {
    enhanceCard(instanceId);
    setEnhancementCharacter(null);
    toast.success("Enhancement complete! All stats permanently increased!");
  };

  const handleSellCard = (character: Character) => {
    if (!hasCard(character.id)) {
      toast.error("You don't own this card!");
      return;
    }

    const rarityValues = {
      Common: { gold: 100, stones: 2 },
      Rare: { gold: 500, stones: 5 },
      Epic: { gold: 2000, stones: 15 },
      Legendary: { gold: 10000, stones: 50 },
    };

    const value = rarityValues[character.rarity];
    removeCard(character.id, character.instanceId);
    addMaterials({
      "Gold Coins": value.gold,
      "Enhancement Stones": value.stones,
    });
    toast.success(`Sold ${character.name} for ${value.gold} Gold and ${value.stones} Enhancement Stones!`);
    setSelectedCharacter(null);
  };

  const handleImageGenerated = (imageUrl: string, characterData?: Character) => {
    if (characterData) {
      addCard(characterData);
      toast.success(`${characterData.name} added to your collection!`);
    } else if (fullscreenCharacter) {
      // Update the portrait of the existing character
      const updatedChar = { ...fullscreenCharacter, image: imageUrl };
      removeCard(fullscreenCharacter.id, fullscreenCharacter.instanceId);
      addCard(updatedChar);
      setFullscreenCharacter(updatedChar);
      toast.success("Portrait updated!");
    }
    setShowAIEditor(false);
  };

  return (
    <div className="min-h-screen pt-16 pb-8">
      <Navigation />
      
      <div className="container mx-auto px-4 py-6">
        <div className="text-center mb-6">
          <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent animate-shimmer drop-shadow-lg">
            Character Collection
          </h1>
          <p className="text-muted-foreground text-lg mb-3">
            Browse and manage your powerful heroines
          </p>
          <div className="flex items-center justify-center gap-4 text-sm">
            <Badge variant="outline" className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-accent" />
              {inventory.gems} Gems
            </Badge>
            <Badge variant="outline" className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-yellow-500" />
              {inventory.materials["Gold Coins"] || 0} Gold
            </Badge>
            <Badge variant="outline" className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-primary" />
              {inventory.ownedCards.length}/{historicalCharacters.length} Owned
            </Badge>
          </div>
        </div>
        
        <div className="flex flex-wrap justify-center gap-3 mb-6">
          <Button
            onClick={() => setShowRegenerationModal(true)}
            variant="outline"
            className="anime-button"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Regenerate All Portraits
          </Button>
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
          {(["All", "Owned", "Unowned"] as const).map((ownership) => (
            <Button
              key={ownership}
              variant={ownershipFilter === ownership ? "default" : "outline"}
              onClick={() => setOwnershipFilter(ownership)}
              className={ownershipFilter === ownership ? "glow-primary" : ""}
            >
              {ownership === "Owned" && <CheckCircle className="w-4 h-4 mr-1" />}
              {ownership === "Unowned" && <Lock className="w-4 h-4 mr-1" />}
              {ownership}
            </Button>
          ))}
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
          {filteredCharacters.map((character) => {
            const owned = hasCard(character.id);
            return (
              <div key={character.id} className="relative group">
                <div className={!owned ? "opacity-50 grayscale" : ""}>
                  <CharacterCard 
                    character={character}
                    onClick={() => setSelectedCharacter(character)}
                  />
                </div>
                {!owned && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                    <Lock className="w-8 h-8 text-white" />
                  </div>
                )}
                {owned && (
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
                )}
              </div>
            );
          })}
        </div>
      </div>

      {selectedCharacter && hasCard(selectedCharacter.id) && (
        <CharacterDetail
          character={selectedCharacter}
          onLevelUp={handleLevelUp}
          onEquip={handleEquip}
          onClose={() => setSelectedCharacter(null)}
          onSell={() => handleSellCard(selectedCharacter)}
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
          if (fullscreenCharacter) {
            setAIEditMode("edit");
            setShowAIEditor(true);
          }
        }}
      />

      {evolutionCharacter && (
        <EvolutionModal
          character={evolutionCharacter}
          isOpen={true}
          onClose={() => setEvolutionCharacter(null)}
          onEvolve={handleEvolve}
          duplicates={getDuplicates(evolutionCharacter.id)}
        />
      )}

      {enhancementCharacter && hasCard(enhancementCharacter.id) && (
        <EnhancementModal
          character={enhancementCharacter}
          isOpen={true}
          onClose={() => setEnhancementCharacter(null)}
          onEnhance={handleEnhance}
          materials={inventory.materials}
        />
      )}

      <AIAssetEditor
        isOpen={showAIEditor}
        onClose={() => setShowAIEditor(false)}
        mode={aiEditMode}
        currentImageUrl={fullscreenCharacter?.image}
        onImageGenerated={handleImageGenerated}
      />

      <PortraitRegenerationModal
        isOpen={showRegenerationModal}
        onClose={() => setShowRegenerationModal(false)}
        onComplete={handleRegenerationComplete}
      />
    </div>
  );
};

export default Gallery;
