import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Swords, Shield, Heart, Zap, Skull } from "lucide-react";

interface CombatAction {
  actor: string;
  action: string;
  damage?: number;
  healing?: number;
  isCritical?: boolean;
}

interface CombatLogProps {
  actions: CombatAction[];
  isPlaying: boolean;
}

export const CombatLog = ({ actions, isPlaying }: CombatLogProps) => {
  const getActionIcon = (action: CombatAction) => {
    if (action.damage && action.damage > 0) {
      return action.isCritical ? <Zap className="w-4 h-4 text-yellow-500" /> : <Swords className="w-4 h-4 text-red-500" />;
    }
    if (action.healing && action.healing > 0) {
      return <Heart className="w-4 h-4 text-green-500" />;
    }
    return <Shield className="w-4 h-4 text-blue-500" />;
  };

  return (
    <Card className="p-4 bg-muted/30">
      <h3 className="font-bold mb-3 flex items-center gap-2">
        <Skull className="w-5 h-5" />
        Combat Log
      </h3>
      <ScrollArea className="h-64">
        <div className="space-y-2">
          {actions.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">
              {isPlaying ? "Battle in progress..." : "No combat actions yet"}
            </p>
          )}
          {actions.map((action, index) => (
            <div
              key={index}
              className={`text-sm p-2 rounded flex items-start gap-2 animate-in slide-in-from-left ${
                action.isCritical ? 'bg-yellow-500/10 border border-yellow-500/20' : 'bg-background/50'
              }`}
            >
              {getActionIcon(action)}
              <div className="flex-1">
                <span className="font-semibold text-primary">{action.actor}</span>
                {" "}
                <span>{action.action}</span>
                {action.damage !== undefined && action.damage > 0 && (
                  <span className={`ml-1 font-bold ${action.isCritical ? 'text-yellow-500' : 'text-red-500'}`}>
                    {action.isCritical && "CRITICAL! "}
                    -{action.damage} HP
                  </span>
                )}
                {action.healing !== undefined && action.healing > 0 && (
                  <span className="ml-1 font-bold text-green-500">
                    +{action.healing} HP
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </Card>
  );
};
