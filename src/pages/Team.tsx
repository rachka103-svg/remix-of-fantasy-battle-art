import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import CharacterCard from "@/components/CharacterCard";
import CharacterDetail from "@/components/CharacterDetail";
import { FullscreenCardView } from "@/components/FullscreenCardView";
import { EvolutionModal } from "@/components/EvolutionModal";
import { EnhancementModal } from "@/components/EnhancementModal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Swords, Save, Zap, Eye } from "lucide-react";
import { toast } from "sonner";
import { Character } from "@/types/character";
import { historicalCharacters } from "@/data/historicalCharacters";
import { usePlayerInventory } from "@/hooks/usePlayerInventory";

const Team = () => {
  const { inventory, evolveCard, enhanceCard, getDuplicates, hasCard, removeCard, addMaterials } = usePlayerInventory();
  const [selectedTeam, setSelectedTeam] = useState<Character[]>([]);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [fullscreenCharacter, setFullscreenCharacter] = useState<Character | null>(null);
  const [evolutionCharacter, setEvolutionCharacter] = useState<Character | null>(null);
  const [enhancementCharacter, setEnhancementCharacter] = useState<Character | null>(null);

  // Combine historical characters with owned cards from inventory
  // Use owned cards which have instanceId
  const allCharacters = inventory.ownedCards;

  // Load saved team on mount
  useEffect(() => {
    const savedTeam = localStorage.getItem("savedTeam");
    if (savedTeam) {
      try {
        const teamInstanceIds = JSON.parse(savedTeam);
        const team = teamInstanceIds.map((instanceId: string) => 
          inventory.ownedCards.find(c => c.instanceId === instanceId)
        ).filter(Boolean) as Character[];
        setSelectedTeam(team);
      } catch (e) {
        console.error("Failed to load saved team", e);
      }
    }
  }, [inventory.ownedCards]);

  const toggleCharacter = (character: Character) => {
    if (selectedTeam.find(c => c.instanceId === character.instanceId)) {
      setSelectedTeam(selectedTeam.filter(c => c.instanceId !== character.instanceId));
      toast.info(`${character.name} removed from team`);
    } else if (selectedTeam.length < 5) {
      setSelectedTeam([...selectedTeam, character]);
      toast.success(`${character.name} added to team`);
    } else {
      toast.error("Team is full! (Max 5 heroes)");
    }
  };

  const saveTeam = () => {
    if (selectedTeam.length === 0) {
      toast.error("No team to save!");
      return;
    }
    const teamInstanceIds = selectedTeam.map(c => c.instanceId);
    localStorage.setItem("savedTeam", JSON.stringify(teamInstanceIds));
    toast.success("Team saved successfully!");
  };

  // Calculate formation bonus based on element synergy
  const getFormationBonus = () => {
    if (selectedTeam.length < 3) return null;
    
    const elementCount: { [key: string]: number } = {};
    selectedTeam.forEach(char => {
      elementCount[char.element] = (elementCount[char.element] || 0) + 1;
    });

    const maxElement = Object.entries(elementCount).reduce((max, [element, count]) => 
      count > max.count ? { element, count } : max
    , { element: "", count: 0 });

    if (maxElement.count >= 3) {
      return {
        element: maxElement.element,
        bonus: maxElement.count * 10, // 10% per matching element
      };
    }
    return null;
  };

  const formationBonus = getFormationBonus();
  const basePower = selectedTeam.reduce((sum, char) => sum + char.power, 0);
  const totalPower = formationBonus 
    ? Math.floor(basePower * (1 + formationBonus.bonus / 100))
    : basePower;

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

  const handleLevelUp = () => {
    toast.success("Level up feature coming soon!");
  };

  const handleEquip = (slot: "weapon" | "armor" | "accessory") => {
    toast.info(`Equipment management for ${slot} coming soon!`);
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

  return (
    <div className="min-h-screen pt-16">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 gradient-primary bg-clip-text text-transparent">
            Team Builder
          </h1>
          <p className="text-muted-foreground">
            Build your perfect squad (Max 5 heroes)
          </p>
        </div>
        
        {/* Current Team */}
        <Card className="mb-8 p-6 gradient-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Users className="w-6 h-6 text-primary" />
              Your Team ({selectedTeam.length}/5)
            </h2>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Total Power</div>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-bold text-primary">{totalPower.toLocaleString()}</div>
                {formationBonus && (
                  <Badge variant="outline" className="bg-gradient-to-r from-primary to-secondary text-white border-0">
                    <Zap className="w-3 h-3 mr-1" />
                    +{formationBonus.bonus}%
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {selectedTeam.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {selectedTeam.map((char) => (
                <Card key={char.id} className="p-3">
                  <p className="font-bold text-sm truncate mb-2">{char.name}</p>
                  <div className="flex items-center gap-1 mb-2">
                    <Zap className="w-3 h-3 text-amber-500" />
                    <span className="font-bold">{char.power}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Lv. {char.level}</p>
                </Card>
              ))}
            </div>
          ) : (
            <div className="min-h-[300px] flex items-center justify-center border-2 border-dashed border-muted rounded-lg">
              <div className="text-center">
                <Users className="w-16 h-16 text-muted-foreground/50 mx-auto mb-2" />
                <p className="text-muted-foreground">Select heroes to build your team</p>
              </div>
            </div>
          )}
          
          <div className="flex gap-3 mt-6">
            <Button 
              variant="outline" 
              size="lg" 
              className="flex-1"
              onClick={saveTeam}
              disabled={selectedTeam.length === 0}
            >
              <Save className="w-5 h-5 mr-2" />
              Save Team
            </Button>
            {selectedTeam.length === 5 && (
              <Button variant="hero" size="lg" className="flex-1">
                <Swords className="w-5 h-5 mr-2" />
                Enter Battle
              </Button>
            )}
          </div>
        </Card>
        
        {/* Available Characters */}
        <div>
          <h2 className="text-2xl font-bold mb-4">
            Available Heroes ({allCharacters.length})
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {allCharacters.map((character) => (
              <div key={character.instanceId || character.id} className="relative group">
                <CharacterCard
                  character={character}
                  onClick={() => toggleCharacter(character)}
                  selected={selectedTeam.some(c => c.instanceId === character.instanceId)}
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
          toast.info("AI editing available in Gallery page");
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
    </div>
  );
};

export default Team;
