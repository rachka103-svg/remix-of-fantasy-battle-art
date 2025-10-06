import { Character } from "@/types/character";

interface EnemyFormationProps {
  enemies: Character[];
}

const EnemyFormation = ({ enemies }: EnemyFormationProps) => {
  return (
    <div className="grid grid-cols-3 gap-2">
      {enemies.map((enemy, index) => (
        <div
          key={index}
          className="relative group"
        >
          <div className="aspect-square rounded-lg overflow-hidden border-2 border-destructive/50 bg-destructive/10">
            <img
              src={enemy.image}
              alt={enemy.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
            <p className="text-xs font-bold text-white truncate">{enemy.name}</p>
            <p className="text-xs text-red-300">{enemy.role}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default EnemyFormation;
