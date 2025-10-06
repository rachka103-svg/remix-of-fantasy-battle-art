import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface VillageAreaProps {
  icon: LucideIcon;
  title: string;
  description: string;
  onClick: () => void;
  locked?: boolean;
  gradient?: string;
}

const VillageArea = ({ icon: Icon, title, description, onClick, locked = false, gradient = "gradient-anime" }: VillageAreaProps) => {
  return (
    <Card
      className={cn(
        "anime-card p-6 cursor-pointer relative overflow-hidden group",
        locked && "opacity-50 cursor-not-allowed"
      )}
      onClick={locked ? undefined : onClick}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="relative z-10">
        <div className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center mb-4 mx-auto",
          gradient,
          "glow-anime"
        )}>
          <Icon className="w-8 h-8 text-primary-foreground" />
        </div>
        
        <h3 className="text-xl font-bold text-center mb-2 gradient-anime bg-clip-text text-transparent">
          {title}
        </h3>
        
        <p className="text-sm text-muted-foreground text-center">
          {description}
        </p>
        
        {locked && (
          <div className="absolute top-2 right-2 bg-destructive text-destructive-foreground px-2 py-1 rounded text-xs font-bold">
            LOCKED
          </div>
        )}
      </div>
    </Card>
  );
};

export default VillageArea;
