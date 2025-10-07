import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Character } from "@/types/character";
import { X, Star, TrendingUp, Sparkles, Wand2 } from "lucide-react";

interface FullscreenCardViewProps {
  character: Character | null;
  isOpen: boolean;
  onClose: () => void;
  onEnhance?: () => void;
  onEvolve?: () => void;
  onEditWithAI?: () => void;
}

export const FullscreenCardView = ({ 
  character, 
  isOpen, 
  onClose, 
  onEnhance, 
  onEvolve,
  onEditWithAI 
}: FullscreenCardViewProps) => {
  if (!character) return null;

  const stars = character.rarity === "Legendary" ? 5 : character.rarity === "Epic" ? 4 : character.rarity === "Rare" ? 3 : 2;

  const rarityColors = {
    "Legendary": "from-amber-500 via-yellow-400 to-amber-500",
    "Epic": "from-purple-500 via-pink-400 to-purple-500",
    "Rare": "from-blue-500 via-cyan-400 to-blue-500",
    "Common": "from-slate-500 via-gray-400 to-slate-500",
  };

  const rarityGlow = character.rarity === "Legendary" 
    ? "shadow-[0_0_80px_rgba(251,191,36,0.6)]" 
    : character.rarity === "Epic" 
    ? "shadow-[0_0_60px_rgba(168,85,247,0.5)]"
    : "shadow-[0_0_40px_rgba(59,130,246,0.4)]";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[95vh] p-0 overflow-hidden bg-black/95 border-primary/30">
        {/* Animated background particles/lights */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className={`absolute inset-0 bg-gradient-to-br ${rarityColors[character.rarity]} opacity-10 animate-pulse`} />
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className={`absolute w-1 h-1 bg-gradient-to-r ${rarityColors[character.rarity]} rounded-full animate-float`}
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${3 + Math.random() * 4}s`,
              }}
            />
          ))}
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="absolute top-4 right-4 z-50 rounded-full bg-black/50 hover:bg-black/70"
        >
          <X className="w-5 h-5" />
        </Button>

        <div className="grid md:grid-cols-2 gap-0 h-full relative z-10">
          {/* Image Section */}
          <div className="relative aspect-[3/4] md:aspect-auto overflow-hidden">
            <img
              src={character.image}
              alt={character.name}
              className={`w-full h-full object-cover animate-scale-in ${rarityGlow}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
            
            <div className="absolute top-4 left-4 flex gap-1 animate-fade-in">
              {Array.from({ length: stars }).map((_, i) => (
                <Star 
                  key={i} 
                  className="w-6 h-6 fill-amber-400 text-amber-400 drop-shadow-lg animate-pulse" 
                  style={{ animationDelay: `${i * 0.1}s` }}
                />
              ))}
            </div>

            <Badge className={`absolute top-4 right-4 text-lg px-3 py-1 bg-gradient-to-r ${rarityColors[character.rarity]} border-0 animate-fade-in`}>
              {character.rarity}
            </Badge>
          </div>

          {/* Info Section */}
          <div className="p-6 space-y-4 overflow-y-auto bg-gradient-to-b from-card/80 to-background/95">
            <div>
              <h2 className="text-3xl font-bold mb-1">{character.name}</h2>
              <div className="flex gap-2 items-center text-sm text-muted-foreground">
                <span>{character.class}</span>
                <span>•</span>
                <span>{character.role}</span>
              </div>
            </div>

            {character.level && (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-lg px-3 py-1">
                  Level {character.level}
                </Badge>
                <Badge className="bg-primary text-lg px-3 py-1">
                  PWR {character.power}
                </Badge>
              </div>
            )}

            {character.stats && (
              <div className="bg-card/50 p-4 rounded-lg space-y-2">
                <h3 className="font-semibold text-lg mb-3">Stats</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">HP:</span>
                    <span className="font-semibold">{character.stats.hp}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Attack:</span>
                    <span className="font-semibold">{character.stats.attack}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Defense:</span>
                    <span className="font-semibold">{character.stats.defense}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Speed:</span>
                    <span className="font-semibold">{character.stats.speed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Crit Rate:</span>
                    <span className="font-semibold">{character.stats.critRate}%</span>
                  </div>
                </div>
              </div>
            )}

            {character.personality && (
              <div className="bg-card/50 p-4 rounded-lg">
                <h3 className="font-semibold text-lg mb-2">Personality</h3>
                <p className="text-sm text-muted-foreground">{character.personality}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-4">
              {onEditWithAI && (
                <Button onClick={onEditWithAI} variant="outline" className="anime-button">
                  <Wand2 className="w-4 h-4 mr-2" />
                  Edit with AI
                </Button>
              )}
              {onEnhance && (
                <Button onClick={onEnhance} className="bg-accent hover:bg-accent/90">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Enhance
                </Button>
              )}
              {onEvolve && character.level && character.level >= 5 && (
                <Button onClick={onEvolve} className="col-span-2">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Evolve
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
