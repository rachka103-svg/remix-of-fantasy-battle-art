import { Character } from "@/types/character";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, Swords, Shield, Zap } from "lucide-react";

interface BattleFormationProps {
  team: Character[];
  isEnemy?: boolean;
  formationBonus?: {
    element: string;
    bonus: number;
  };
}

const elementColors = {
  Fire: "from-red-500 to-orange-500",
  Water: "from-blue-500 to-cyan-500",
  Earth: "from-green-600 to-emerald-500",
  Wind: "from-teal-400 to-cyan-300",
  Light: "from-yellow-300 to-amber-200",
  Dark: "from-purple-600 to-violet-800",
};

const BattleFormation = ({ team, isEnemy = false, formationBonus }: BattleFormationProps) => {
  const formations = [
    [2], // Row 1: 2 characters (front)
    [3], // Row 2: 3 characters (back)
  ];

  const getCharacterAtPosition = (rowIndex: number, posIndex: number): Character | null => {
    const positions = [
      [0, 1],       // Front row positions (indices 0, 1)
      [2, 3, 4],    // Back row positions (indices 2, 3, 4)
    ];
    const charIndex = positions[rowIndex][posIndex];
    return team[charIndex] || null;
  };

  return (
    <div className="space-y-4">
      {formationBonus && (
        <Card className="p-3 bg-gradient-to-r from-primary/20 to-secondary/20 border-primary/50">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold">Formation Bonus</span>
            <Badge variant="outline" className="bg-gradient-to-r from-primary to-secondary text-white border-0">
              {formationBonus.element} +{formationBonus.bonus}%
            </Badge>
          </div>
        </Card>
      )}
      
      <div className="space-y-3">
        {formations.map((row, rowIndex) => (
          <div 
            key={rowIndex} 
            className={`grid gap-3 ${row[0] === 2 ? 'grid-cols-2' : 'grid-cols-3'} max-w-lg ${isEnemy ? 'ml-auto' : 'mr-auto'}`}
          >
            {Array.from({ length: row[0] }).map((_, posIndex) => {
              const character = getCharacterAtPosition(rowIndex, posIndex);
              
              if (!character) {
                return (
                  <div 
                    key={posIndex}
                    className="aspect-[3/4] border-2 border-dashed border-muted/30 rounded-lg"
                  />
                );
              }

              return (
                <Card
                  key={posIndex}
                  className={`relative overflow-hidden group hover:scale-105 transition-all duration-300 aspect-[3/4] bg-gradient-to-br ${elementColors[character.element]}`}
                >
                  {/* Character Portrait */}
                  <div 
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${character.image})` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                  </div>

                  {/* Character Info */}
                  <div className="relative h-full flex flex-col justify-end p-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1">
                        <Badge className={`text-[10px] px-1 py-0 bg-gradient-to-r ${elementColors[character.element]} border-0`}>
                          {character.element}
                        </Badge>
                        <Badge variant="outline" className="text-[10px] px-1 py-0">
                          Lv.{character.level}
                        </Badge>
                      </div>
                      <h4 className="text-xs font-bold text-white line-clamp-1">
                        {character.name}
                      </h4>
                      
                      {/* Quick Stats */}
                      <div className="grid grid-cols-2 gap-1 text-[10px] text-white/90">
                        <div className="flex items-center gap-0.5">
                          <Heart className="w-2.5 h-2.5" />
                          {character.stats.hp}
                        </div>
                        <div className="flex items-center gap-0.5">
                          <Swords className="w-2.5 h-2.5" />
                          {character.stats.attack}
                        </div>
                        <div className="flex items-center gap-0.5">
                          <Shield className="w-2.5 h-2.5" />
                          {character.stats.defense}
                        </div>
                        <div className="flex items-center gap-0.5">
                          <Zap className="w-2.5 h-2.5" />
                          {character.stats.speed}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Unique Ability Indicator */}
                  {character.uniqueAbility && (
                    <div className="absolute top-1 right-1">
                      <div className="w-4 h-4 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 flex items-center justify-center animate-pulse">
                        <Zap className="w-2.5 h-2.5 text-white" />
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export default BattleFormation;
