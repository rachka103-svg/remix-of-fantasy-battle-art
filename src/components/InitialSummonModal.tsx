import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import CharacterCard from "@/components/CharacterCard";
import { Character } from "@/types/character";
import { historicalCharacters } from "@/data/historicalCharacters";
import { Sparkles, RotateCcw, Check } from "lucide-react";
import { toast } from "sonner";

interface InitialSummonModalProps {
  isOpen: boolean;
  onConfirm: (selectedCharacters: Character[]) => void;
}

export const InitialSummonModal = ({ isOpen, onConfirm }: InitialSummonModalProps) => {
  const [summonedCharacters, setSummonedCharacters] = useState<Character[]>([]);
  const [rerollCount, setRerollCount] = useState(0);

  const performSummon = () => {
    const characters: Character[] = [];
    const availableCharacters = [...historicalCharacters];
    
    // Guarantee at least 1 Epic and 1 Rare
    const epic = availableCharacters.filter(c => c.rarity === "Epic")[Math.floor(Math.random() * availableCharacters.filter(c => c.rarity === "Epic").length)];
    const rare = availableCharacters.filter(c => c.rarity === "Rare")[Math.floor(Math.random() * availableCharacters.filter(c => c.rarity === "Rare").length)];
    
    characters.push(epic, rare);
    
    // Fill remaining 8 slots with random summons
    for (let i = 0; i < 8; i++) {
      const roll = Math.random() * 100;
      let rarity: "Common" | "Rare" | "Epic" | "Legendary";
      
      if (roll < 0.5) rarity = "Legendary";
      else if (roll < 5) rarity = "Epic";
      else if (roll < 25) rarity = "Rare";
      else rarity = "Common";
      
      const pool = availableCharacters.filter(c => c.rarity === rarity);
      const char = pool[Math.floor(Math.random() * pool.length)];
      if (char) characters.push(char);
    }
    
    setSummonedCharacters(characters);
    setRerollCount(prev => prev + 1);
    toast.success("✨ 10 Heroes Summoned!");
  };

  useEffect(() => {
    if (isOpen && summonedCharacters.length === 0) {
      performSummon();
    }
  }, [isOpen]);

  const handleReroll = () => {
    performSummon();
  };

  const handleConfirm = () => {
    onConfirm(summonedCharacters);
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-3xl flex items-center gap-2 justify-center">
            <Sparkles className="w-8 h-8 text-amber-500" />
            Welcome! Free 10x Summon
            <Sparkles className="w-8 h-8 text-amber-500" />
          </DialogTitle>
          <p className="text-center text-muted-foreground">
            Build your starting roster! Re-roll as many times as you want until you're satisfied.
          </p>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Badge variant="outline" className="text-lg px-4 py-2">
              {rerollCount} Re-rolls Used
            </Badge>
            <div className="flex gap-2">
              <Button onClick={handleReroll} variant="outline" size="lg">
                <RotateCcw className="w-5 h-5 mr-2" />
                Re-roll Again
              </Button>
              <Button onClick={handleConfirm} variant="default" size="lg">
                <Check className="w-5 h-5 mr-2" />
                Confirm Selection
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {summonedCharacters.map((character, index) => (
              <CharacterCard
                key={`${character.id}-${index}`}
                character={character}
                onClick={() => {}}
                selected={false}
              />
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
