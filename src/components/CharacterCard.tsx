import { Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export type Rarity = "Common" | "Rare" | "Epic" | "Legendary";
export type Role = "Tank" | "Warrior" | "Mage" | "Archer" | "Assassin" | "Support";

export interface Skill {
  id: string;
  name: string;
  description: string;
  cooldown: number;
  damage?: number;
  healing?: number;
  effect?: string;
}

export interface Equipment {
  id: string;
  name: string;
  type: "Weapon" | "Armor" | "Accessory";
  rarity: Rarity;
  stats: {
    power?: number;
    hp?: number;
    attack?: number;
    defense?: number;
    speed?: number;
    critRate?: number;
  };
}

interface Character {
  id: string;
  name: string;
  rarity: Rarity;
  class: string;
  role: Role;
  power: number;
  image: string;
  level?: number;
  maxLevel?: number;
  experience?: number;
  skills?: Skill[];
  equipment?: {
    weapon?: Equipment;
    armor?: Equipment;
    accessory?: Equipment;
  };
  stats?: {
    hp: number;
    attack: number;
    defense: number;
    speed: number;
    critRate: number;
  };
  personality?: string;
  affection?: number;
}

interface CharacterCardProps {
  character: Character;
  onClick?: () => void;
  selected?: boolean;
}

const rarityColors = {
  Common: "from-muted to-muted-foreground/30",
  Rare: "gradient-rare",
  Epic: "gradient-epic",
  Legendary: "gradient-legendary",
};

const rarityGlow = {
  Common: "",
  Rare: "glow-rare",
  Epic: "glow-epic",
  Legendary: "glow-legendary",
};

const CharacterCard = ({ character, onClick, selected }: CharacterCardProps) => {
  const stars = character.rarity === "Legendary" ? 5 : character.rarity === "Epic" ? 4 : character.rarity === "Rare" ? 3 : 2;

  return (
    <Card
      className={cn(
        "anime-card relative overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.03] group",
        rarityGlow[character.rarity],
        selected && "ring-4 ring-primary glow-anime scale-[1.03]"
      )}
      onClick={onClick}
    >
      <div className="aspect-[3/4] relative">
        <img
          src={character.image}
          alt={character.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
        />
        <div className={cn(
          "absolute inset-0 opacity-40 transition-opacity group-hover:opacity-30",
          rarityColors[character.rarity]
        )} />
        
        <div className="absolute top-3 right-3 flex gap-0.5 drop-shadow-lg">
          {Array.from({ length: stars }).map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-accent text-accent animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
          ))}
        </div>
        
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black via-black/80 to-transparent">
          <h3 className="font-bold text-xl mb-1 drop-shadow-lg bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
            {character.name}
          </h3>
          <div className="flex justify-between items-center text-xs mb-2">
            <span className="px-2 py-0.5 rounded-full bg-primary/20 backdrop-blur-sm border border-primary/30 text-primary font-semibold">
              {character.role}
            </span>
            {character.level && (
              <div className="flex flex-col items-end gap-1">
                <span className="px-2 py-0.5 rounded-full bg-accent/20 backdrop-blur-sm border border-accent/30 text-accent font-bold">
                  Lv.{character.level}/{character.maxLevel}
                </span>
                {character.experience !== undefined && (
                  <div className="w-20">
                    <Progress 
                      value={(character.experience / ((character.level || 1) * 100)) * 100} 
                      className="h-1"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">{character.class}</span>
            <span className="font-bold text-sm px-2 py-0.5 rounded-md bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-lg">
              {character.power}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default CharacterCard;
export type { Character };
