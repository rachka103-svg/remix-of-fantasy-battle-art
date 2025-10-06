import { useState } from "react";
import Navigation from "@/components/Navigation";
import CharacterCard, { Character } from "@/components/CharacterCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import summonPortal from "@/assets/summon-portal.jpg";
import { Sparkles, Gem } from "lucide-react";
import { toast } from "sonner";
import { historicalCharacters } from "@/data/historicalCharacters";

const Summon = () => {
  const [summoning, setSummoning] = useState(false);
  const [summonedCharacter, setSummonedCharacter] = useState<Character | null>(null);
  const [gems, setGems] = useState(500);

  const performSummon = () => {
    if (gems < 100) {
      toast.error("Not enough gems!");
      return;
    }

    setSummoning(true);
    setGems(prev => prev - 100);
    
    setTimeout(() => {
      const random = Math.random();
      let character: Character;
      
      const legendaryChars = historicalCharacters.filter(c => c.rarity === "Legendary");
      const epicChars = historicalCharacters.filter(c => c.rarity === "Epic");
      const rareChars = historicalCharacters.filter(c => c.rarity === "Rare");
      const commonChars = historicalCharacters.filter(c => c.rarity === "Common");
      
      if (random < 0.05) {
        character = legendaryChars[Math.floor(Math.random() * legendaryChars.length)];
      } else if (random < 0.25) {
        character = epicChars[Math.floor(Math.random() * epicChars.length)];
      } else if (random < 0.60) {
        character = rareChars[Math.floor(Math.random() * rareChars.length)];
      } else {
        character = commonChars[Math.floor(Math.random() * commonChars.length)];
      }
      
      setSummonedCharacter(character);
      setSummoning(false);
      
      toast.success(`Summoned ${character.rarity}: ${character.name}!`);
    }, 2000);
  };

  const resetSummon = () => {
    setSummonedCharacter(null);
  };

  return (
    <div className="min-h-screen pt-16">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 gradient-primary bg-clip-text text-transparent">
            Mystical Summoning
          </h1>
          <p className="text-muted-foreground mb-4">
            Summon powerful heroines from the mystical portal
          </p>
          <div className="flex items-center justify-center gap-2 text-accent font-bold text-xl">
            <Gem className="w-6 h-6" />
            {gems} Gems
          </div>
        </div>
        
        <div className="max-w-4xl mx-auto">
          <div className="relative mb-8">
            <Card className="overflow-hidden">
              <div
                className="aspect-square bg-cover bg-center relative"
                style={{ backgroundImage: `url(${summonPortal})` }}
              >
                {summoning && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <div className="text-4xl font-bold gradient-primary bg-clip-text text-transparent animate-pulse">
                      Summoning...
                    </div>
                  </div>
                )}
                
                {summonedCharacter && !summoning && (
                  <div className="absolute inset-0 flex items-center justify-center p-8 bg-black/70 animate-in fade-in duration-500">
                    <div className="w-64">
                      <CharacterCard character={summonedCharacter} />
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!summonedCharacter ? (
              <>
                <Button
                  variant="hero"
                  size="lg"
                  onClick={performSummon}
                  disabled={summoning || gems < 100}
                  className="text-lg"
                >
                  <Sparkles className="w-5 h-5" />
                  Single Summon (100 Gems)
                </Button>
                <Button
                  variant="premium"
                  size="lg"
                  onClick={performSummon}
                  disabled={summoning || gems < 100}
                  className="text-lg"
                >
                  <Gem className="w-5 h-5" />
                  10x Summon (1000 Gems)
                </Button>
              </>
            ) : (
              <Button
                variant="default"
                size="lg"
                onClick={resetSummon}
                className="text-lg"
              >
                Summon Again
              </Button>
            )}
          </div>
          
          <Card className="mt-8 p-6 gradient-card">
            <h3 className="font-bold text-lg mb-3">Summon Rates</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-amber-400">Legendary (5★)</span>
                <span className="text-muted-foreground">5%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-purple-400">Epic (4★)</span>
                <span className="text-muted-foreground">20%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-400">Rare (3★)</span>
                <span className="text-muted-foreground">35%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Common (2★)</span>
                <span className="text-muted-foreground">40%</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Summon;
