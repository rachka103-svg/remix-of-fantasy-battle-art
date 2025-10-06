import { Star, Heart, Shield, Swords, Zap, TrendingUp, Plus, Flame, Droplet, Mountain, Wind, Sun, Moon, DollarSign } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Character, Element } from "@/types/character";
import { cn } from "@/lib/utils";

const elementIcons = {
  Fire: Flame,
  Water: Droplet,
  Earth: Mountain,
  Wind: Wind,
  Light: Sun,
  Dark: Moon,
};

interface CharacterDetailProps {
  character: Character;
  onLevelUp?: () => void;
  onEquip?: (slot: "weapon" | "armor" | "accessory") => void;
  onSell?: () => void;
  onClose?: () => void;
}

const roleColors = {
  Tank: "from-blue-600 to-blue-800",
  Warrior: "from-red-600 to-red-800",
  Mage: "from-purple-600 to-purple-800",
  Archer: "from-green-600 to-green-800",
  Assassin: "from-gray-600 to-gray-800",
  Support: "from-yellow-600 to-yellow-800",
};

const CharacterDetail = ({ character, onLevelUp, onEquip, onSell, onClose }: CharacterDetailProps) => {
  const stars = character.rarity === "Legendary" ? 5 : character.rarity === "Epic" ? 4 : character.rarity === "Rare" ? 3 : 2;
  const expProgress = (character.experience / (character.level * 100)) * 100;
  const canLevelUp = character.level < character.maxLevel && character.experience >= character.level * 100;

  const rarityValues = {
    Common: { gold: 100, stones: 2 },
    Rare: { gold: 500, stones: 5 },
    Epic: { gold: 2000, stones: 15 },
    Legendary: { gold: 10000, stones: 50 },
  };

  const sellValue = rarityValues[character.rarity];

  return (
    <div className="fixed inset-0 bg-black/80 z-50 overflow-y-auto">
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-4xl mx-auto overflow-hidden">
          {/* Header */}
          <div className="relative h-64 bg-gradient-to-br from-primary/20 to-accent/20">
            <img
              src={character.image}
              alt={character.name}
              className="w-full h-full object-cover"
            />
            <div className={cn(
              "absolute inset-0 bg-gradient-to-t opacity-60",
              roleColors[character.role]
            )} />
            
            <div className="absolute top-4 right-4 flex gap-2">
              {Array.from({ length: stars }).map((_, i) => (
                <Star key={i} className="w-6 h-6 fill-amber-400 text-amber-400" />
              ))}
            </div>
            
            <div className="absolute bottom-4 left-4 right-4">
              <h2 className="text-3xl font-bold text-white mb-2">{character.name}</h2>
              <div className="flex gap-2 flex-wrap">
                <Badge variant="secondary">{character.role}</Badge>
                <Badge variant="outline" className="bg-black/50 text-white border-white/30">{character.class}</Badge>
                <Badge variant="outline" className="bg-black/50 text-white border-white/30">Lv.{character.level}</Badge>
                <Badge variant="outline" className="bg-black/50 text-white border-white/30 flex items-center gap-1">
                  {(() => {
                    const ElementIcon = elementIcons[character.element];
                    return <ElementIcon className="w-3 h-3" />;
                  })()}
                  {character.element}
                </Badge>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Stats */}
            <div>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Stats
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <StatItem icon={<Swords />} label="Power" value={character.power} />
                <StatItem icon={<Heart />} label="HP" value={character.stats.hp} />
                <StatItem icon={<Swords />} label="Attack" value={character.stats.attack} />
                <StatItem icon={<Shield />} label="Defense" value={character.stats.defense} />
                <StatItem icon={<Zap />} label="Speed" value={character.stats.speed} />
                <StatItem icon={<Star />} label="Crit Rate" value={`${character.stats.critRate}%`} />
              </div>
            </div>

            {/* Level & Experience */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-muted-foreground">
                  Level {character.level} / {character.maxLevel}
                </span>
                <span className="text-sm text-accent font-bold">
                  {character.experience} / {character.level * 100} EXP
                </span>
              </div>
              <Progress value={expProgress} className="h-2 mb-3" />
              {canLevelUp && (
                <Button onClick={onLevelUp} variant="premium" className="w-full">
                  <TrendingUp className="w-4 h-4" />
                  Level Up!
                </Button>
              )}
            </div>

            {/* Skills */}
            <div>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                Skills
              </h3>
              <div className="grid gap-3">
                {character.uniqueAbility && (
                  <Card className="p-4 bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border-amber-500/50">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-amber-400" />
                        <h4 className="font-bold text-amber-400">{character.uniqueAbility.name}</h4>
                        <Badge variant="outline" className="bg-amber-500/20 border-amber-500 text-xs">UNIQUE</Badge>
                      </div>
                      <Badge variant="outline">CD: {character.uniqueAbility.cooldown}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{character.uniqueAbility.description}</p>
                    {character.uniqueAbility.damage && (
                      <p className="text-sm text-red-400 mt-1">Damage: {character.uniqueAbility.damage}</p>
                    )}
                    {character.uniqueAbility.effect && (
                      <p className="text-sm text-primary mt-1">Effect: {character.uniqueAbility.effect}</p>
                    )}
                  </Card>
                )}
                {character.skills.map((skill) => (
                  <Card key={skill.id} className="p-4 bg-secondary/50">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-primary">{skill.name}</h4>
                      <Badge variant="outline">CD: {skill.cooldown}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{skill.description}</p>
                    {skill.damage && (
                      <p className="text-sm text-red-400 mt-1">Damage: {skill.damage}</p>
                    )}
                    {skill.healing && (
                      <p className="text-sm text-green-400 mt-1">Healing: {skill.healing}</p>
                    )}
                  </Card>
                ))}
              </div>
            </div>

            {/* Equipment */}
            <div>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Equipment
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                <EquipmentSlot
                  type="weapon"
                  equipment={character.equipment.weapon}
                  onEquip={onEquip}
                />
                <EquipmentSlot
                  type="armor"
                  equipment={character.equipment.armor}
                  onEquip={onEquip}
                />
                <EquipmentSlot
                  type="accessory"
                  equipment={character.equipment.accessory}
                  onEquip={onEquip}
                />
              </div>
            </div>

            {/* Personality & Affection */}
            <div>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Heart className="w-5 h-5 text-primary" />
                Relationship
              </h3>
              <p className="text-sm text-muted-foreground mb-3">{character.personality}</p>
              <div className="flex items-center gap-3">
                <Heart className="w-5 h-5 text-pink-500 fill-pink-500" />
                <Progress value={character.affection} className="flex-1 h-3" />
                <span className="text-sm font-bold text-pink-500">{character.affection}%</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3 pt-4 border-t">
              <div className="flex gap-3">
                <Button variant="outline" onClick={onClose} className="flex-1">
                  Close
                </Button>
                <Button variant="hero" className="flex-1">
                  <Heart className="w-4 h-4" />
                  Date
                </Button>
              </div>
              {onSell && (
                <Button 
                  variant="destructive" 
                  onClick={onSell}
                  className="w-full"
                >
                  <DollarSign className="w-4 h-4 mr-2" />
                  Sell for {sellValue.gold} Gold + {sellValue.stones} Stones
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

const StatItem = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) => (
  <div className="flex items-center gap-2 p-3 bg-secondary/50 rounded-lg">
    <div className="text-primary">{icon}</div>
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="font-bold">{value}</div>
    </div>
  </div>
);

const EquipmentSlot = ({ 
  type, 
  equipment, 
  onEquip 
}: { 
  type: "weapon" | "armor" | "accessory"; 
  equipment?: any; 
  onEquip?: (slot: "weapon" | "armor" | "accessory") => void;
}) => (
  <Card className="p-4 text-center">
    <div className="text-xs text-muted-foreground mb-2 capitalize">{type}</div>
    {equipment ? (
      <div>
        <div className="font-bold text-sm mb-1">{equipment.name}</div>
        <Badge variant="secondary" className="mb-2">{equipment.rarity}</Badge>
        <div className="text-xs space-y-1">
          {equipment.stats.power && <div>Power: +{equipment.stats.power}</div>}
          {equipment.stats.attack && <div>ATK: +{equipment.stats.attack}</div>}
          {equipment.stats.defense && <div>DEF: +{equipment.stats.defense}</div>}
        </div>
      </div>
    ) : (
      <Button
        variant="outline"
        size="sm"
        onClick={() => onEquip?.(type)}
        className="w-full mt-2"
      >
        <Plus className="w-4 h-4" />
        Equip
      </Button>
    )}
  </Card>
);

export default CharacterDetail;
