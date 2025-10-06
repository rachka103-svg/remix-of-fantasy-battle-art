import { useState } from "react";
import { Character } from "@/types/character";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface EvolutionModalProps {
  character: Character;
  isOpen: boolean;
  onClose: () => void;
  onEvolve: (characterId: string) => void;
}

export const EvolutionModal = ({ character, isOpen, onClose, onEvolve }: EvolutionModalProps) => {
  const [isEvolving, setIsEvolving] = useState(false);
  const { toast } = useToast();

  const canEvolve = character.level >= 5;
  const evolutionCost = 500 * (character.level / 5);

  const handleEvolve = async () => {
    if (!canEvolve) {
      toast({
        title: "Cannot Evolve",
        description: `${character.name} must be at least level 5 to evolve.`,
        variant: "destructive",
      });
      return;
    }

    setIsEvolving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Check if evolution record exists
      const { data: existingEvolution } = await supabase
        .from("character_evolutions")
        .select("*")
        .eq("user_id", user.id)
        .eq("character_id", character.id)
        .maybeSingle();

      const newEvolutionLevel = (existingEvolution?.evolution_level || 0) + 1;

      if (existingEvolution) {
        await supabase
          .from("character_evolutions")
          .update({ evolution_level: newEvolutionLevel })
          .eq("id", existingEvolution.id);
      } else {
        await supabase
          .from("character_evolutions")
          .insert({
            user_id: user.id,
            character_id: character.id,
            evolution_level: 1,
          });
      }

      toast({
        title: "Evolution Successful!",
        description: `${character.name} has evolved to level ${newEvolutionLevel}! Stats increased by 20%!`,
      });

      onEvolve(character.id);
      onClose();
    } catch (error) {
      console.error("Evolution error:", error);
      toast({
        title: "Evolution Failed",
        description: "An error occurred during evolution.",
        variant: "destructive",
      });
    } finally {
      setIsEvolving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Sparkles className="w-6 h-6 text-primary" />
            Character Evolution
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center justify-center gap-8">
            <div className="text-center">
              <img
                src={character.image}
                alt={character.name}
                className="w-32 h-32 rounded-lg object-cover mb-2"
              />
              <p className="font-semibold">{character.name}</p>
              <Badge variant="outline">Current</Badge>
            </div>

            <ArrowRight className="w-8 h-8 text-primary" />

            <div className="text-center">
              <div className="w-32 h-32 rounded-lg bg-gradient-to-br from-primary/20 to-primary/40 flex items-center justify-center mb-2 border-2 border-primary">
                <Sparkles className="w-16 h-16 text-primary animate-pulse" />
              </div>
              <p className="font-semibold">{character.name} ★</p>
              <Badge className="bg-primary">Evolved</Badge>
            </div>
          </div>

          <div className="bg-card p-4 rounded-lg space-y-2">
            <h3 className="font-semibold text-lg">Evolution Benefits:</h3>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>• +20% to all base stats</li>
              <li>• New visual effects and border</li>
              <li>• Increased skill power</li>
              <li>• Higher evolution level unlocks unique abilities</li>
            </ul>
          </div>

          <div className="bg-card p-4 rounded-lg space-y-2">
            <h3 className="font-semibold">Requirements:</h3>
            <div className="flex justify-between items-center">
              <span className="text-sm">Level Requirement:</span>
              <Badge variant={canEvolve ? "default" : "destructive"}>
                {character.level} / 5
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Evolution Cost:</span>
              <span className="text-sm font-semibold">{Math.floor(evolutionCost)} Gems</span>
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={handleEvolve}
              disabled={!canEvolve || isEvolving}
              className="flex-1"
            >
              {isEvolving ? "Evolving..." : "Evolve Character"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
