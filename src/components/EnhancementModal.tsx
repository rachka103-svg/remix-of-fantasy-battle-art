import { useState } from "react";
import { Character } from "@/types/character";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, Star, Box, ArrowRight } from "lucide-react";
import { toast } from "sonner";

interface EnhancementModalProps {
  character: Character;
  isOpen: boolean;
  onClose: () => void;
  onEnhance: (instanceId: string) => void;
  materials?: { [key: string]: number };
}

export const EnhancementModal = ({ 
  character, 
  isOpen, 
  onClose, 
  onEnhance, 
  materials = {} 
}: EnhancementModalProps) => {
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const statsIncrease = 10; // 10% increase per enhancement
  const materialCost = {
    "Enhancement Stones": 3,
    "Gold Coins": 300,
  };

  // Calculate new stats
  const calculateNewStats = () => {
    const multiplier = 1 + (statsIncrease / 100);
    return {
      power: Math.floor(character.power * multiplier),
      hp: Math.floor((character.stats?.hp || 0) * multiplier),
      attack: Math.floor((character.stats?.attack || 0) * multiplier),
      defense: Math.floor((character.stats?.defense || 0) * multiplier),
      speed: Math.floor((character.stats?.speed || 0) * multiplier),
    };
  };

  const newStats = calculateNewStats();

  const canEnhance = () => {
    return Object.entries(materialCost).every(([mat, cost]) => (materials[mat] || 0) >= cost);
  };

  const handleEnhance = async () => {
    if (!canEnhance()) {
      toast.error("Insufficient materials!");
      return;
    }

    if (!character.instanceId) {
      toast.error("Invalid character instance!");
      return;
    }

    setIsEnhancing(true);
    
    setTimeout(() => {
      setIsEnhancing(false);
      setShowResults(true);
      
      setTimeout(() => {
        onEnhance(character.instanceId!);
        toast.success(`${character.name} has been enhanced!`);
        onClose();
        setShowResults(false);
      }, 2000);
    }, 1000);
  };

  const StatComparison = ({ label, oldValue, newValue }: { label: string; oldValue: number; newValue: number }) => (
    <div className="flex items-center justify-between py-2 px-3 bg-card rounded-lg">
      <span className="text-sm font-medium">{label}:</span>
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">{oldValue}</span>
        <ArrowRight className="w-4 h-4 text-primary" />
        <span className="text-primary font-bold">{newValue}</span>
        <span className="text-xs text-green-500">+{newValue - oldValue}</span>
      </div>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" aria-describedby="enhancement-description">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <TrendingUp className="w-6 h-6 text-accent" />
            Enhance Character
          </DialogTitle>
          <p id="enhancement-description" className="sr-only">
            Enhance your character to permanently increase all stats by {statsIncrease}%
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Character Display */}
          <div className="flex items-center justify-center gap-8">
            <div className="text-center">
              <img
                src={character.image}
                alt={character.name}
                className="w-32 h-32 rounded-lg object-cover mb-2 border-2 border-border"
              />
              <p className="font-semibold">{character.name}</p>
              <Badge variant="outline">Level {character.level}</Badge>
            </div>

            <div className={`transition-all duration-500 ${showResults ? 'scale-125 rotate-12' : ''}`}>
              <Star className={`w-12 h-12 text-accent ${isEnhancing ? 'animate-spin' : 'animate-pulse'}`} />
            </div>

            <div className="text-center">
              <div className={`w-32 h-32 rounded-lg bg-gradient-to-br from-accent/20 to-accent/40 flex items-center justify-center mb-2 border-2 border-accent transition-all duration-500 ${showResults ? 'glow-legendary scale-110' : ''}`}>
                <TrendingUp className="w-16 h-16 text-accent" />
              </div>
              <p className="font-semibold">{character.name} +</p>
              <Badge className="bg-accent text-accent-foreground">Enhanced</Badge>
            </div>
          </div>

          {/* Stat Changes Preview */}
          <div className="bg-card/50 p-4 rounded-lg space-y-2">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <Box className="w-5 h-5" />
              Stat Changes ({statsIncrease}% Increase)
            </h3>
            
            <StatComparison label="Power" oldValue={character.power} newValue={newStats.power} />
            {character.stats && (
              <>
                <StatComparison label="HP" oldValue={character.stats.hp} newValue={newStats.hp} />
                <StatComparison label="Attack" oldValue={character.stats.attack} newValue={newStats.attack} />
                <StatComparison label="Defense" oldValue={character.stats.defense} newValue={newStats.defense} />
                <StatComparison label="Speed" oldValue={character.stats.speed} newValue={newStats.speed} />
              </>
            )}
          </div>

          {/* Material Cost */}
          <div className="bg-card p-4 rounded-lg space-y-2">
            <h3 className="font-semibold">Required Materials:</h3>
            {Object.entries(materialCost).map(([mat, cost]) => {
              const hasEnough = (materials[mat] || 0) >= cost;
              return (
                <div key={mat} className="flex justify-between items-center">
                  <span className="text-sm">{mat}:</span>
                  <div className="flex items-center gap-2">
                    <Progress 
                      value={Math.min(100, ((materials[mat] || 0) / cost) * 100)} 
                      className="w-32 h-2"
                    />
                    <span className={`text-sm font-semibold ${hasEnough ? 'text-green-500' : 'text-red-500'}`}>
                      {materials[mat] || 0} / {cost}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {showResults && (
            <div className="text-center p-6 bg-gradient-to-r from-accent/20 to-primary/20 rounded-lg animate-fade-in">
              <h3 className="text-2xl font-bold text-accent mb-2">Enhancement Complete! ✨</h3>
              <p className="text-muted-foreground">All stats have been permanently increased!</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1" disabled={isEnhancing}>
              Cancel
            </Button>
            <Button
              onClick={handleEnhance}
              disabled={isEnhancing || !canEnhance() || showResults}
              className="flex-1 bg-accent hover:bg-accent/90"
            >
              {isEnhancing ? "Enhancing..." : showResults ? "Success!" : "Enhance Character"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};