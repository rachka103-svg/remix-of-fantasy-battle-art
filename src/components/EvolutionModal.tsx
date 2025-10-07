import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Character } from "@/types/character";
import { Star, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface EvolutionModalProps {
  character: Character | null;
  isOpen: boolean;
  onClose: () => void;
  onEvolve: (instanceId: string, fodderInstanceIds: string[]) => void;
  duplicates: Character[];
}

export const EvolutionModal = ({
  character,
  isOpen,
  onClose,
  onEvolve,
  duplicates,
}: EvolutionModalProps) => {
  const [selectedFodder, setSelectedFodder] = useState<string[]>([]);

  if (!character) return null;

  const availableFodder = duplicates.filter(d => d.instanceId !== character.instanceId);
  const currentStars = character.stars || 1;
  const maxStars = 10;
  const canEvolve = currentStars < maxStars && selectedFodder.length > 0;
  const newStars = Math.min(maxStars, currentStars + selectedFodder.length);

  const toggleFodder = (instanceId: string) => {
    if (currentStars + selectedFodder.length >= maxStars && !selectedFodder.includes(instanceId)) {
      toast.error("Maximum stars reached!");
      return;
    }
    
    setSelectedFodder(prev =>
      prev.includes(instanceId)
        ? prev.filter(id => id !== instanceId)
        : [...prev, instanceId]
    );
  };

  const handleEvolve = () => {
    if (!canEvolve || !character.instanceId) return;
    
    onEvolve(character.instanceId, selectedFodder);
    toast.success(`${character.name} evolved to ${newStars} stars! ⭐`);
    setSelectedFodder([]);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Evolution System</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current Character */}
          <Card className="p-4 bg-gradient-to-br from-primary/20 to-secondary/20">
            <div className="flex items-center gap-4">
              <img
                src={character.image}
                alt={character.name}
                className="w-24 h-32 object-cover rounded-lg"
              />
              <div className="flex-1">
                <h3 className="font-bold text-xl mb-2">{character.name}</h3>
                <div className="flex items-center gap-2 mb-2">
                  {Array.from({ length: currentStars }).map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                  ))}
                  {currentStars < maxStars && (
                    <>
                      <span className="text-muted-foreground mx-2">→</span>
                      {Array.from({ length: newStars }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 ${
                            i < currentStars
                              ? "fill-amber-400 text-amber-400"
                              : "fill-amber-400/50 text-amber-400/50"
                          }`}
                        />
                      ))}
                    </>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Power: {character.power} → {character.power + Math.floor(character.power * 0.2 * selectedFodder.length)}
                </p>
              </div>
            </div>
          </Card>

          {/* Instructions */}
          <div className="bg-card/50 p-4 rounded-lg">
            <p className="text-sm text-muted-foreground">
              Select duplicate cards to use as evolution material. Each duplicate adds 1 star (max 10 stars).
              Stars increase your card's power by 20% per evolution.
            </p>
          </div>

          {/* Available Duplicates */}
          {availableFodder.length > 0 ? (
            <div>
              <h4 className="font-semibold mb-3">
                Available Duplicates ({availableFodder.length})
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {availableFodder.map((fodder) => (
                  <Card
                    key={fodder.instanceId}
                    className={`p-3 cursor-pointer transition-all ${
                      selectedFodder.includes(fodder.instanceId!)
                        ? "ring-2 ring-primary bg-primary/20"
                        : "hover:bg-accent/50"
                    }`}
                    onClick={() => toggleFodder(fodder.instanceId!)}
                  >
                    <img
                      src={fodder.image}
                      alt={fodder.name}
                      className="w-full aspect-[3/4] object-cover rounded mb-2"
                    />
                    <p className="text-xs font-semibold truncate">{fodder.name}</p>
                    <div className="flex items-center gap-1 mt-1">
                      {Array.from({ length: fodder.stars || 1 }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No duplicate cards available for evolution.</p>
              <p className="text-sm mt-2">Obtain duplicates through summoning!</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={handleEvolve}
              disabled={!canEvolve}
              className="flex-1 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Evolve ({selectedFodder.length} duplicates)
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
