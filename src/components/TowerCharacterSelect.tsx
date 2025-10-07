import { Character } from "@/types/character";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Zap, X } from "lucide-react";

interface TowerCharacterSelectProps {
  open: boolean;
  onClose: () => void;
  characters: Character[];
  onSelect: (character: Character) => void;
}

export const TowerCharacterSelect = ({ open, onClose, characters, onSelect }: TowerCharacterSelectProps) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl gradient-primary bg-clip-text text-transparent">
            Select Your Tower Champion
          </DialogTitle>
          <DialogDescription>
            Choose one hero to battle solo in the tower. Only the strongest will prevail!
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
          {characters.map((character) => (
            <Card
              key={character.instanceId || character.id}
              className="overflow-hidden cursor-pointer hover:scale-105 transition-transform gradient-card"
              onClick={() => onSelect(character)}
            >
              <div className="relative">
                <img
                  src={character.image}
                  alt={character.name}
                  className="w-full h-40 object-cover"
                />
                <div className="absolute top-2 right-2">
                  <Badge className="bg-primary/90">
                    Lv.{character.level || 1}
                  </Badge>
                </div>
                {character.stars && character.stars > 1 && (
                  <div className="absolute top-2 left-2">
                    <Badge className="bg-amber-500/90">
                      ⭐ {character.stars}
                    </Badge>
                  </div>
                )}
              </div>
              <div className="p-3">
                <h3 className="font-bold text-sm mb-1 truncate">{character.name}</h3>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-xs">
                    <Zap className="w-3 h-3 text-amber-500" />
                    <span className="font-bold">{character.power.toLocaleString()}</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {character.rarity}
                  </Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {characters.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <p>You don't have any heroes yet!</p>
            <p className="text-sm mt-2">Visit the Summon page to get your first hero.</p>
          </div>
        )}

        <div className="flex justify-end mt-4">
          <Button variant="outline" onClick={onClose}>
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
