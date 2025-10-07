import { BattleCharacter } from "@/types/battle";
import { Card } from "@/components/ui/card";
import { Zap } from "lucide-react";

interface BattleFormationProps {
  team: BattleCharacter[];
  isPlayer: boolean;
}

const BattleFormation = ({ team, isPlayer }: BattleFormationProps) => {
  const totalPower = team.reduce((sum, char) => sum + char.power, 0);

  return (
    <div className="space-y-4">
      {/* Team Power Display */}
      <Card className={`p-4 ${isPlayer ? "bg-primary/10 border-primary/50" : "bg-destructive/10 border-destructive/50"}`}>
        <div className="text-center space-y-2">
          <p className="text-sm font-bold text-muted-foreground">
            {isPlayer ? "Your Team" : "Enemy Team"}
          </p>
          <div className="flex items-center justify-center gap-2">
            <Zap className="w-6 h-6 text-amber-500" />
            <p className="text-3xl font-bold">{totalPower}</p>
          </div>
          <p className="text-xs text-muted-foreground">Total Power</p>
        </div>
      </Card>

      {/* Character Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {team.map((char) => (
          <Card
            key={char.id}
            className={`p-3 ${
              isPlayer ? "bg-card/90 border-primary/30" : "bg-card/90 border-destructive/30"
            }`}
          >
            <div className="space-y-2">
              <p className="font-bold text-sm truncate">{char.name}</p>
              
              <div className="flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-500" />
                <span className="text-lg font-bold">{char.power}</span>
              </div>

              <div className="space-y-1">
                {char.skills.map((skill, i) => (
                  <div
                    key={i}
                    className={`text-xs px-2 py-1 rounded ${
                      skill.type === "team_boost"
                        ? "bg-green-500/20 text-green-400"
                        : "bg-red-500/20 text-red-400"
                    }`}
                  >
                    {skill.type === "team_boost" ? "↑" : "↓"} {skill.percentage}%
                  </div>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default BattleFormation;
