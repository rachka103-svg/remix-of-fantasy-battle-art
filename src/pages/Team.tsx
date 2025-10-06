import { useState } from "react";
import Navigation from "@/components/Navigation";
import CharacterCard, { Character } from "@/components/CharacterCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import charLegendary1 from "@/assets/char-legendary-1.jpg";
import charEpic1 from "@/assets/char-epic-1.jpg";
import charRare1 from "@/assets/char-rare-1.jpg";
import { Users, Swords } from "lucide-react";
import { toast } from "sonner";

const availableCharacters: Character[] = [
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
];

const Team = () => {
  const [selectedTeam, setSelectedTeam] = useState<Character[]>([]);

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

  const totalPower = selectedTeam.reduce((sum, char) => sum + char.power, 0);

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
              <div className="text-2xl font-bold text-primary">{totalPower.toLocaleString()}</div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 min-h-[200px]">
            {selectedTeam.map((character) => (
              <CharacterCard
                key={character.id}
                character={character}
                onClick={() => toggleCharacter(character)}
                selected
              />
            ))}
            {Array.from({ length: 5 - selectedTeam.length }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="aspect-[3/4] border-2 border-dashed border-muted rounded-lg flex items-center justify-center"
              >
                <Users className="w-12 h-12 text-muted-foreground/50" />
              </div>
            ))}
          </div>
          
          {selectedTeam.length === 5 && (
            <Button variant="hero" size="lg" className="w-full mt-6">
              <Swords className="w-5 h-5" />
              Enter Battle
            </Button>
          )}
        </Card>
        
        {/* Available Characters */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Available Heroes</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {availableCharacters.map((character) => (
              <CharacterCard
                key={character.id}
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
