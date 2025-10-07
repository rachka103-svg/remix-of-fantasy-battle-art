import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Gem, ArrowLeft, Sparkles, Sword, Shield, Crown } from "lucide-react";
import { usePlayerInventory } from "@/hooks/usePlayerInventory";
import { toast } from "sonner";
import { Equipment } from "@/types/character";
import { allEquipment } from "@/data/equipment";
import summonPortal from "@/assets/summon-portal.jpg";

const EquipmentGacha = () => {
  const navigate = useNavigate();
  const { inventory, addMaterials, removeMaterials } = usePlayerInventory();
  const gems = inventory.gems;
  const [isSummoning, setIsSummoning] = useState(false);
  const [summonedEquipment, setSummonedEquipment] = useState<Equipment[]>([]);
  const [pityCounter, setPityCounter] = useState(0);

  const SINGLE_COST = 50;
  const MULTI_COST = 450; // 10x for 10% discount

  useEffect(() => {
    const savedPity = localStorage.getItem("equipmentGachaPity");
    if (savedPity) {
      setPityCounter(parseInt(savedPity));
    }
  }, []);

  const getRandomEquipment = (guaranteedRarity?: "Epic" | "Legendary"): Equipment => {
    let rarityRoll = Math.random() * 100;
    let targetRarity: string;

    if (guaranteedRarity) {
      targetRarity = guaranteedRarity;
    } else {
      // Normal rates: 70% Common, 25% Rare, 4% Epic, 1% Legendary
      if (rarityRoll < 70) targetRarity = "Common";
      else if (rarityRoll < 95) targetRarity = "Rare";
      else if (rarityRoll < 99) targetRarity = "Epic";
      else targetRarity = "Legendary";
    }

    const eligibleEquipment = allEquipment.filter(eq => eq.rarity === targetRarity);
    const selected = eligibleEquipment[Math.floor(Math.random() * eligibleEquipment.length)];
    
    // Extract only Equipment properties
    const { dropChance, minStage, maxStage, sources, ...equipmentData } = selected;
    return equipmentData as Equipment;
  };

  const performSummon = (count: number) => {
    const cost = count === 1 ? SINGLE_COST : MULTI_COST;
    
    if (gems < cost) {
      toast.error(`Not enough gems! You need ${cost} gems.`);
      return;
    }

    setIsSummoning(true);
    removeMaterials({ gems: cost });

    setTimeout(() => {
      const results: Equipment[] = [];
      let newPity = pityCounter;

      for (let i = 0; i < count; i++) {
        newPity++;
        
        // Pity system: guaranteed Epic at 30, Legendary at 50
        let equipment: Equipment;
        if (newPity >= 50) {
          equipment = getRandomEquipment("Legendary");
          newPity = 0;
          toast.success("🌟 LEGENDARY GUARANTEED! Pity reset!");
        } else if (newPity >= 30) {
          equipment = getRandomEquipment("Epic");
          if (newPity >= 50) newPity = 0;
        } else {
          equipment = getRandomEquipment();
          
          // Reset pity on Epic or Legendary pull
          if (equipment.rarity === "Epic" || equipment.rarity === "Legendary") {
            newPity = 0;
          }
        }

        results.push(equipment);
      }

      setPityCounter(newPity);
      localStorage.setItem("equipmentGachaPity", newPity.toString());
      setSummonedEquipment(results);
      setIsSummoning(false);

      // Add equipment to inventory (as materials for now)
      const equipmentCounts: { [key: string]: number } = {};
      results.forEach(eq => {
        equipmentCounts[eq.name] = (equipmentCounts[eq.name] || 0) + 1;
      });
      addMaterials(equipmentCounts);

      const legendary = results.filter(e => e.rarity === "Legendary").length;
      const epic = results.filter(e => e.rarity === "Epic").length;
      
      if (legendary > 0) {
        toast.success(`✨ ${legendary} LEGENDARY equipment obtained!`);
      } else if (epic > 0) {
        toast.success(`⭐ ${epic} Epic equipment obtained!`);
      }
    }, 2000);
  };

  const resetSummon = () => {
    setSummonedEquipment([]);
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "Legendary": return "text-yellow-400 border-yellow-400";
      case "Epic": return "text-purple-400 border-purple-400";
      case "Rare": return "text-blue-400 border-blue-400";
      default: return "text-gray-400 border-gray-400";
    }
  };

  const getEquipmentIcon = (type: string) => {
    switch (type) {
      case "Weapon": return <Sword className="w-8 h-8" />;
      case "Armor": return <Shield className="w-8 h-8" />;
      case "Accessory": return <Crown className="w-8 h-8" />;
      default: return <Sparkles className="w-8 h-8" />;
    }
  };

  return (
    <div className="min-h-screen pt-16">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          
          <div className="flex items-center gap-2">
            <Gem className="w-5 h-5 text-accent" />
            <span className="font-bold text-accent">{gems} Gems</span>
          </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold gradient-primary bg-clip-text text-transparent mb-2">
            Equipment Gacha
          </h1>
          <p className="text-muted-foreground">
            Summon powerful weapons, armor, and accessories
          </p>
        </div>

        {/* Summon Portal */}
        <div className="max-w-4xl mx-auto mb-8">
          <Card className="overflow-hidden gradient-card">
            <div 
              className="h-64 bg-cover bg-center relative"
              style={{ backgroundImage: `url(${summonPortal})` }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute inset-0 flex items-center justify-center">
                {isSummoning ? (
                  <div className="text-center">
                    <Sparkles className="w-16 h-16 text-primary animate-pulse mx-auto mb-4" />
                    <p className="text-xl font-bold text-white">Summoning...</p>
                  </div>
                ) : summonedEquipment.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 p-4 overflow-y-auto max-h-56">
                    {summonedEquipment.map((equipment, index) => (
                      <div
                        key={index}
                        className={`p-4 rounded-lg border-2 ${getRarityColor(equipment.rarity)} bg-black/60 backdrop-blur-sm animate-scale-in text-center`}
                      >
                        <div className="flex justify-center mb-2">
                          {getEquipmentIcon(equipment.type)}
                        </div>
                        <p className="text-xs font-bold text-white truncate">{equipment.name}</p>
                        <Badge className={`text-xs mt-1 ${getRarityColor(equipment.rarity)}`}>
                          {equipment.rarity}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center">
                    <Sparkles className="w-16 h-16 text-primary mx-auto mb-4" />
                    <p className="text-xl font-bold text-white">Ready to Summon</p>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Pity Progress */}
        <Card className="max-w-4xl mx-auto mb-6 p-6 gradient-card">
          <h3 className="font-bold mb-4">Pity System Progress</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Epic Guarantee</span>
                <span className="font-bold">{pityCounter} / 30</span>
              </div>
              <Progress value={(pityCounter / 30) * 100} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Legendary Guarantee</span>
                <span className="font-bold">{pityCounter} / 50</span>
              </div>
              <Progress value={(pityCounter / 50) * 100} className="h-2" />
            </div>
          </div>
        </Card>

        {/* Summon Buttons */}
        <div className="max-w-4xl mx-auto mb-8">
          {summonedEquipment.length > 0 ? (
            <Button
              onClick={resetSummon}
              className="w-full anime-button py-6 text-lg"
            >
              Summon Again
            </Button>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <Button
                onClick={() => performSummon(1)}
                disabled={isSummoning || gems < SINGLE_COST}
                className="anime-button py-6 text-lg"
              >
                <Gem className="w-5 h-5 mr-2" />
                Single Summon ({SINGLE_COST} Gems)
              </Button>
              <Button
                onClick={() => performSummon(10)}
                disabled={isSummoning || gems < MULTI_COST}
                className="anime-button py-6 text-lg"
              >
                <Gem className="w-5 h-5 mr-2" />
                10x Summon ({MULTI_COST} Gems)
              </Button>
            </div>
          )}
        </div>

        {/* Summon Rates */}
        <Card className="max-w-4xl mx-auto p-6 gradient-card">
          <h3 className="font-bold mb-4">Summon Rates</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Common</span>
              <span className="text-gray-400">70%</span>
            </div>
            <div className="flex justify-between">
              <span>Rare</span>
              <span className="text-blue-400">25%</span>
            </div>
            <div className="flex justify-between">
              <span>Epic</span>
              <span className="text-purple-400">4%</span>
            </div>
            <div className="flex justify-between">
              <span>Legendary</span>
              <span className="text-yellow-400">1%</span>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground">
              • Epic guaranteed at 30 summons without Epic/Legendary
            </p>
            <p className="text-xs text-muted-foreground">
              • Legendary guaranteed at 50 summons without Legendary
            </p>
            <p className="text-xs text-muted-foreground">
              • Pity resets when you get Epic or Legendary
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default EquipmentGacha;
