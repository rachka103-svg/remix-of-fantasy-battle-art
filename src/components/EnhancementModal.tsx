import { useState } from "react";
import { Character } from "@/types/character";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, Star, Coins, Box, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import CharacterCard from "./CharacterCard";

interface EnhancementModalProps {
  character: Character;
  isOpen: boolean;
  onClose: () => void;
  onEnhance: (characterId: string, materials?: { [key: string]: number }, sacrificeCards?: Character[]) => void;
  availableCharacters?: Character[];
  materials?: { [key: string]: number };
}

export const EnhancementModal = ({ character, isOpen, onClose, onEnhance, availableCharacters = [], materials = {} }: EnhancementModalProps) => {
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhanceMethod, setEnhanceMethod] = useState<"materials" | "cards">("materials");
  const [selectedCards, setSelectedCards] = useState<Character[]>([]);
  const { toast } = useToast();

  const statsIncrease = 5; // 5% increase per enhancement
  const materialCost = {
    "Enhancement Stones": 5,
    "Gold Coins": 500,
  };

  const handleCardSelect = (card: Character) => {
    if (selectedCards.find(c => c.id === card.id)) {
      setSelectedCards(selectedCards.filter(c => c.id !== card.id));
    } else if (selectedCards.length < 5) {
      setSelectedCards([...selectedCards, card]);
    }
  };

  const canEnhanceWithMaterials = () => {
    return Object.entries(materialCost).every(([mat, cost]) => (materials[mat] || 0) >= cost);
  };

  const canEnhanceWithCards = () => {
    return selectedCards.length > 0;
  };

  const handleEnhance = async () => {
    if (enhanceMethod === "materials" && !canEnhanceWithMaterials()) {
      toast({
        title: "Insufficient Materials",
        description: "You don't have enough materials for enhancement.",
        variant: "destructive",
      });
      return;
    }

    if (enhanceMethod === "cards" && !canEnhanceWithCards()) {
      toast({
        title: "No Cards Selected",
        description: "Please select at least one card to sacrifice.",
        variant: "destructive",
      });
      return;
    }

    setIsEnhancing(true);
    
    setTimeout(() => {
      toast({
        title: "Enhancement Successful!",
        description: `${character.name}'s stats increased by ${statsIncrease}%!`,
      });
      
      if (enhanceMethod === "materials") {
        onEnhance(character.id, materialCost);
      } else {
        onEnhance(character.id, undefined, selectedCards);
      }
      
      setIsEnhancing(false);
      setSelectedCards([]);
      onClose();
    }, 1000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <TrendingUp className="w-6 h-6 text-accent" />
            Enhance Character
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center justify-center gap-8">
            <div className="text-center">
              <img
                src={character.image}
                alt={character.name}
                className="w-32 h-32 rounded-lg object-cover mb-2 border-2 border-border"
              />
              <p className="font-semibold">{character.name}</p>
              <Badge variant="outline">Current</Badge>
            </div>

            <Star className="w-8 h-8 text-accent animate-pulse" />

            <div className="text-center">
              <div className="w-32 h-32 rounded-lg bg-gradient-to-br from-accent/20 to-accent/40 flex items-center justify-center mb-2 border-2 border-accent glow-legendary">
                <TrendingUp className="w-16 h-16 text-accent" />
              </div>
              <p className="font-semibold">{character.name} +</p>
              <Badge className="bg-accent text-accent-foreground">Enhanced</Badge>
            </div>
          </div>

          <div className="bg-card p-4 rounded-lg space-y-2">
            <h3 className="font-semibold text-lg">Enhancement Benefits:</h3>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>• +{statsIncrease}% to all stats (HP, Attack, Defense, Speed)</li>
              <li>• Improved visual effects</li>
              <li>• Enhanced skill power</li>
              <li>• Can be enhanced multiple times</li>
            </ul>
          </div>

          <Tabs value={enhanceMethod} onValueChange={(v) => setEnhanceMethod(v as "materials" | "cards")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="materials" className="flex items-center gap-2">
                <Box className="w-4 h-4" />
                Materials
              </TabsTrigger>
              <TabsTrigger value="cards" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Sacrifice Cards
              </TabsTrigger>
            </TabsList>

            <TabsContent value="materials" className="space-y-3">
              <div className="bg-card p-4 rounded-lg space-y-2">
                <h3 className="font-semibold">Required Materials:</h3>
                {Object.entries(materialCost).map(([mat, cost]) => (
                  <div key={mat} className="flex justify-between items-center">
                    <span className="text-sm">{mat}:</span>
                    <span className={`text-sm font-semibold ${(materials[mat] || 0) >= cost ? 'text-green-500' : 'text-red-500'}`}>
                      {materials[mat] || 0} / {cost}
                    </span>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="cards" className="space-y-3">
              <div className="bg-card p-4 rounded-lg">
                <h3 className="font-semibold mb-3">Select Cards to Sacrifice (Max 5):</h3>
                <p className="text-xs text-muted-foreground mb-3">Selected: {selectedCards.length}/5</p>
                <div className="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto">
                  {availableCharacters.filter(c => c.id !== character.id).map((card) => (
                    <div
                      key={card.id}
                      onClick={() => handleCardSelect(card)}
                      className={`cursor-pointer transition-all ${
                        selectedCards.find(c => c.id === card.id) 
                          ? 'ring-2 ring-accent scale-95' 
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      <CharacterCard character={card} />
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={handleEnhance}
              disabled={isEnhancing || (enhanceMethod === "materials" ? !canEnhanceWithMaterials() : !canEnhanceWithCards())}
              className="flex-1 bg-accent hover:bg-accent/90"
            >
              {isEnhancing ? "Enhancing..." : "Enhance Character"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
