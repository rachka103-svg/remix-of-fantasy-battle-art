import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import CharacterCard from "@/components/CharacterCard";
import BattleFormation from "@/components/BattleFormation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Swords, Save, Zap } from "lucide-react";
import { toast } from "sonner";
import { Character } from "@/types/character";
import { historicalCharacters } from "@/data/historicalCharacters";
import { usePlayerInventory } from "@/hooks/usePlayerInventory";

const Team = () => {
  const { inventory } = usePlayerInventory();
  const [selectedTeam, setSelectedTeam] = useState<Character[]>([]);

  // Combine historical characters with AI-generated cards
  const allCharacters = [...historicalCharacters, ...inventory.ownedCards.filter(c => 
    !historicalCharacters.some(h => h.id === c.id)
  )];

  // Load saved team on mount
  useEffect(() => {
    const savedTeam = localStorage.getItem("savedTeam");
    if (savedTeam) {
      try {
        const teamIds = JSON.parse(savedTeam);
        const team = teamIds.map((id: string) => 
          historicalCharacters.find(c => c.id === id)
        ).filter(Boolean) as Character[];
        setSelectedTeam(team);
      } catch (e) {
        console.error("Failed to load saved team", e);
      }
    }
  }, []);

  const toggleCharacter = (character: Character) => {
    if (selectedTeam.find(c => c.id === character.id)) {
      setSelectedTeam(selectedTeam.filter(c => c.id !== character.id));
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
    const teamIds = selectedTeam.map(c => c.id);
    localStorage.setItem("savedTeam", JSON.stringify(teamIds));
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
              <CharacterCard
                key={character.instanceId || character.id}
                character={character}
                onClick={() => toggleCharacter(character)}
                selected={selectedTeam.some(c => c.id === character.id)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Team;
