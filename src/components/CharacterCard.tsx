import { Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type Rarity = "Common" | "Rare" | "Epic" | "Legendary";

interface Character {
  id: string;
  name: string;
  rarity: Rarity;
  class: string;
  power: number;
  image: string;
}

interface CharacterCardProps {
  character: Character;
  onClick?: () => void;
  selected?: boolean;
}

const rarityColors = {
  Common: "from-slate-600 to-slate-800",
  Rare: "from-blue-600 to-blue-800",
  Epic: "from-purple-600 to-purple-800",
  Legendary: "from-amber-500 to-orange-600",
};

const rarityGlow = {
  Common: "",
  Rare: "glow-primary",
  Epic: "glow-epic",
  Legendary: "glow-legendary",
};

const CharacterCard = ({ character, onClick, selected }: CharacterCardProps) => {
  const stars = character.rarity === "Legendary" ? 5 : character.rarity === "Epic" ? 4 : character.rarity === "Rare" ? 3 : 2;

  return (
    <Card
      className={cn(
        "relative overflow-hidden cursor-pointer transition-all duration-300 hover:scale-105",
        rarityGlow[character.rarity],
        selected && "ring-4 ring-primary"
      )}
      onClick={onClick}
    >
      <div className="aspect-[3/4] relative">
        <img
          src={character.image}
          alt={character.name}
          className="w-full h-full object-cover"
        />
        <div className={cn(
          "absolute inset-0 bg-gradient-to-t opacity-60",
          rarityColors[character.rarity]
        )} />
        
        <div className="absolute top-2 right-2 flex gap-0.5">
          {Array.from({ length: stars }).map((_, i) => (
            <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
          ))}
        </div>
        
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 to-transparent">
          <h3 className="font-bold text-lg text-white">{character.name}</h3>
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">{character.class}</span>
            <span className="font-bold text-primary">PWR: {character.power}</span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default CharacterCard;
export type { Character };
