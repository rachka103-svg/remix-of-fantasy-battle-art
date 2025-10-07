import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import CharacterCard from "@/components/CharacterCard";
import { FullscreenCardView } from "@/components/FullscreenCardView";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import summonPortal from "@/assets/summon-portal.jpg";
import { Sparkles, Gem } from "lucide-react";
import { toast } from "sonner";
import { Character } from "@/types/character";
import { historicalCharacters } from "@/data/historicalCharacters";
import { usePlayerInventory } from "@/hooks/usePlayerInventory";

const Summon = () => {
  const [summoning, setSummoning] = useState(false);
  const [summonedCharacters, setSummonedCharacters] = useState<Character[]>([]);
  const [pityCounter, setPityCounter] = useState(0);
  const [showFullscreenCard, setShowFullscreenCard] = useState(false);
  const [highestRarityCard, setHighestRarityCard] = useState<Character | null>(null);
  
  const { inventory, addCard, removeGems } = usePlayerInventory();

  // Load pity counter from localStorage
  useEffect(() => {
    const savedPity = localStorage.getItem("summonPityCounter");
    if (savedPity) {
      setPityCounter(parseInt(savedPity));
    }
  }, []);

  const getHighestRarityCard = (characters: Character[]): Character => {
    const rarityOrder = { "Legendary": 4, "Epic": 3, "Rare": 2, "Common": 1 };
    return characters.reduce((highest, current) => {
      const currentValue = rarityOrder[current.rarity] || 0;
      const highestValue = rarityOrder[highest.rarity] || 0;
      return currentValue > highestValue ? current : highest;
    }, characters[0]);
  };

  const getSummonedCharacter = (currentPity: number): Character => {
    const legendaryChars = historicalCharacters.filter(c => c.rarity === "Legendary");
    const epicChars = historicalCharacters.filter(c => c.rarity === "Epic");
    const rareChars = historicalCharacters.filter(c => c.rarity === "Rare");
    const commonChars = historicalCharacters.filter(c => c.rarity === "Common");
    
    // Guaranteed legendary at 50 pity
    if (currentPity >= 49) {
      return legendaryChars[Math.floor(Math.random() * legendaryChars.length)];
    }
    
    const random = Math.random();
    if (random < 0.05) {
      return legendaryChars[Math.floor(Math.random() * legendaryChars.length)];
    } else if (random < 0.25) {
      return epicChars[Math.floor(Math.random() * epicChars.length)];
    } else if (random < 0.60) {
      return rareChars[Math.floor(Math.random() * rareChars.length)];
    } else {
      return commonChars[Math.floor(Math.random() * commonChars.length)];
    }
  };

  const performSummon = (count: number) => {
    const cost = count === 1 ? 100 : 800;
    if (inventory.gems < cost) {
      toast.error("Not enough gems!");
      return;
    }

    setSummoning(true);
    removeGems(cost);
    
    setTimeout(() => {
      const newCharacters: Character[] = [];
      let newPity = pityCounter;
      
      for (let i = 0; i < count; i++) {
        const character = getSummonedCharacter(newPity);
        newCharacters.push(character);
        
        // Add to owned cards - pass the full character object
        addCard(character);
        
        if (character.rarity === "Legendary") {
          newPity = 0;
        } else {
          newPity++;
        }
      }
      
      setPityCounter(newPity);
      localStorage.setItem("summonPityCounter", newPity.toString());
      
      setSummonedCharacters(newCharacters);
      setSummoning(false);
      
      // Show fullscreen reveal for highest rarity card after a brief delay
      setTimeout(() => {
        const highest = getHighestRarityCard(newCharacters);
        setHighestRarityCard(highest);
        setShowFullscreenCard(true);
      }, 500);
      
      const legendaryCount = newCharacters.filter(c => c.rarity === "Legendary").length;
      if (legendaryCount > 0) {
        toast.success(`⭐ Summoned ${legendaryCount} Legendary hero${legendaryCount > 1 ? 'es' : ''}!`);
      } else {
        toast.success(`Summoned ${count} hero${count > 1 ? 'es' : ''}!`);
      }
    }, 2000);
  };

  const resetSummon = () => {
    setSummonedCharacters([]);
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
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="flex items-center gap-2 text-accent font-bold text-xl">
              <Gem className="w-6 h-6" />
              {inventory.gems} Gems
            </div>
          </div>
          <div className="max-w-md mx-auto">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-muted-foreground">Pity Counter</span>
              <span className="text-accent font-bold">{pityCounter}/50</span>
            </div>
            <Progress value={(pityCounter / 50) * 100} className="h-2" />
            <p className="text-xs text-muted-foreground text-center mt-1">
              Guaranteed 5★ Legendary in {50 - pityCounter} summons
            </p>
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
                
                {summonedCharacters.length > 0 && !summoning && (
                  <div className="absolute inset-0 flex items-center justify-center p-4 bg-black/70 animate-in fade-in duration-500 overflow-auto">
                    <div className={`grid gap-2 ${summonedCharacters.length > 1 ? 'grid-cols-2 md:grid-cols-3' : ''}`}>
                      {summonedCharacters.map((char, idx) => (
                        <div key={idx} className={summonedCharacters.length === 1 ? 'w-64' : 'w-32'}>
                          <CharacterCard character={char} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {summonedCharacters.length === 0 ? (
              <>
                <Button
                  variant="hero"
                  size="lg"
                  onClick={() => performSummon(1)}
                  disabled={summoning || inventory.gems < 100}
                  className="text-lg"
                >
                  <Sparkles className="w-5 h-5" />
                  Single Summon (100 Gems)
                </Button>
                <Button
                  variant="premium"
                  size="lg"
                  onClick={() => performSummon(10)}
                  disabled={summoning || inventory.gems < 800}
                  className="text-lg"
                >
                  <Gem className="w-5 h-5" />
                  10x Summon (800 Gems)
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

      {/* Fullscreen card reveal with stunning effects */}
      <FullscreenCardView
        character={highestRarityCard}
        isOpen={showFullscreenCard}
        onClose={() => setShowFullscreenCard(false)}
      />
    </div>
  );
};

export default Summon;
