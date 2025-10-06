import { useState } from "react";
import { Character } from "@/types/character";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Star, Coins } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface EnhancementModalProps {
  character: Character;
  isOpen: boolean;
  onClose: () => void;
  onEnhance: (characterId: string) => void;
}

export const EnhancementModal = ({ character, isOpen, onClose, onEnhance }: EnhancementModalProps) => {
  const [isEnhancing, setIsEnhancing] = useState(false);
  const { toast } = useToast();

  const enhancementCost = Math.floor(100 * character.level);
  const statsIncrease = 5; // 5% increase per enhancement

  const handleEnhance = async () => {
    setIsEnhancing(true);
    
    // Simulate enhancement
    setTimeout(() => {
      toast({
        title: "Enhancement Successful!",
        description: `${character.name}'s stats increased by ${statsIncrease}%!`,
      });
      
      onEnhance(character.id);
      setIsEnhancing(false);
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

          <div className="bg-card p-4 rounded-lg space-y-2">
            <h3 className="font-semibold">Cost:</h3>
            <div className="flex justify-between items-center">
              <span className="text-sm">Enhancement Cost:</span>
              <div className="flex items-center gap-1">
                <Coins className="w-4 h-4 text-accent" />
                <span className="text-sm font-semibold text-accent">{enhancementCost} Gems</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={handleEnhance}
              disabled={isEnhancing}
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
