import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Character } from "@/types/character";
import { Star, Sparkles, ArrowRight, Zap } from "lucide-react";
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
  const [autoSelecting, setAutoSelecting] = useState(false);
  const [showResults, setShowResults] = useState(false);

  if (!character) return null;

  const availableFodder = duplicates.filter(d => d.instanceId !== character.instanceId);
  const currentStars = character.stars || 1;
  const maxStars = 10;
  const canEvolve = currentStars < maxStars && selectedFodder.length > 0;
  const newStars = Math.min(maxStars, currentStars + selectedFodder.length);
  const powerIncrease = Math.floor(character.power * 0.2 * selectedFodder.length);
  const newPower = character.power + powerIncrease;

  // Auto-select all duplicates
  const autoSelectAll = () => {
    setAutoSelecting(true);
    const maxToSelect = maxStars - currentStars;
    const toSelect = availableFodder
      .slice(0, maxToSelect)
      .map(f => f.instanceId!)
      .filter(Boolean);
    
    setTimeout(() => {
      setSelectedFodder(toSelect);
      setAutoSelecting(false);
      if (toSelect.length > 0) {
        toast.success(`Auto-selected ${toSelect.length} duplicates!`);
      }
    }, 300);
  };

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
    
    setShowResults(true);
    
    setTimeout(() => {
      onEvolve(character.instanceId!, selectedFodder);
      toast.success(`${character.name} evolved to ${newStars} stars! Power increased by ${powerIncrease}! ⭐`, {
        duration: 5000,
      });
      setSelectedFodder([]);
      setShowResults(false);
      onClose();
    }, 2000);
  };

  const StatComparison = ({ label, oldValue, newValue }: { label: string; oldValue: number; newValue: number }) => (
    <div className="flex items-center justify-between py-2 px-3 bg-card/50 rounded-lg">
      <span className="text-sm font-medium">{label}:</span>
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">{oldValue}</span>
        <ArrowRight className="w-4 h-4 text-amber-500" />
        <span className="text-amber-500 font-bold">{newValue}</span>
        <span className="text-xs text-green-500">+{newValue - oldValue}</span>
      </div>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-amber-500" />
            Evolution System
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current Character with Stats */}
          <Card className={`p-4 bg-gradient-to-br from-primary/20 to-secondary/20 transition-all duration-500 ${showResults ? 'glow-legendary scale-105' : ''}`}>
            <div className="flex items-center gap-4">
              <img
                src={character.image}
                alt={character.name}
                className="w-24 h-32 object-cover rounded-lg"
              />
              <div className="flex-1 space-y-3">
                <div>
                  <h3 className="font-bold text-xl mb-2">{character.name}</h3>
                  <div className="flex items-center gap-2 mb-2">
                    {Array.from({ length: currentStars }).map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                    ))}
                    {currentStars < maxStars && selectedFodder.length > 0 && (
                      <>
                        <ArrowRight className="w-4 h-4 text-amber-500 mx-1" />
                        {Array.from({ length: newStars }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-5 h-5 transition-all ${
                              i < currentStars
                                ? "fill-amber-400 text-amber-400"
                                : "fill-amber-400/50 text-amber-400/50 animate-pulse"
                            }`}
                          />
                        ))}
                      </>
                    )}
                  </div>
                </div>

                {selectedFodder.length > 0 && (
                  <div className="space-y-1">
                    <StatComparison label="Power" oldValue={character.power} newValue={newPower} />
                    {character.stats && (
                      <>
                        <StatComparison 
                          label="HP" 
                          oldValue={character.stats.hp} 
                          newValue={Math.floor(character.stats.hp * (1 + 0.2 * selectedFodder.length))} 
                        />
                        <StatComparison 
                          label="Attack" 
                          oldValue={character.stats.attack} 
                          newValue={Math.floor(character.stats.attack * (1 + 0.2 * selectedFodder.length))} 
                        />
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Card>

          {showResults && (
            <div className="text-center p-6 bg-gradient-to-r from-amber-500/20 to-yellow-500/20 rounded-lg animate-fade-in">
              <h3 className="text-2xl font-bold text-amber-500 mb-2">Evolution Complete! ✨</h3>
              <p className="text-muted-foreground">Your character has become stronger!</p>
            </div>
          )}

          {/* Instructions */}
          <div className="bg-card/50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">
                Select duplicates to evolve. Each duplicate adds 1 star and increases power by 20%.
              </p>
              {availableFodder.length > 0 && (
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={autoSelectAll}
                  disabled={autoSelecting || currentStars >= maxStars}
                  className="ml-2"
                >
                  <Zap className="w-4 h-4 mr-1" />
                  Auto-Select
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              <strong>Tip:</strong> Use the Auto-Select button to quickly select all available duplicates!
            </p>
          </div>

          {/* Available Duplicates */}
          {availableFodder.length > 0 ? (
            <div>
              <h4 className="font-semibold mb-3">
                Available Duplicates ({availableFodder.length}) - Selected: {selectedFodder.length}
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-h-96 overflow-y-auto p-1">
                {availableFodder.map((fodder) => (
                  <Card
                    key={fodder.instanceId}
                    className={`p-2 cursor-pointer transition-all ${
                      selectedFodder.includes(fodder.instanceId!)
                        ? "ring-2 ring-amber-500 bg-amber-500/20 scale-95"
                        : "hover:bg-accent/50 hover:scale-105"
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
                    <p className="text-xs text-muted-foreground">Lv.{fodder.level}</p>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground bg-card/30 rounded-lg">
              <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No duplicate cards available for evolution.</p>
              <p className="text-sm mt-2">Obtain duplicates through summoning!</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1" disabled={showResults}>
              Cancel
            </Button>
            <Button
              onClick={handleEvolve}
              disabled={!canEvolve || showResults}
              className="flex-1 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {showResults ? "Evolving..." : `Evolve (${selectedFodder.length} duplicates)`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};