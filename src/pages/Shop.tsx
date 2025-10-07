import { useState } from "react";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Coins, Sparkles, Crown, Package } from "lucide-react";
import { usePlayerInventory } from "@/hooks/usePlayerInventory";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const Shop = () => {
  const { inventory } = usePlayerInventory();
  const [loading, setLoading] = useState(false);

  const gemPackages = [
    { id: "gems_100", name: "Starter Pack", gems: 100, price: 4.99, icon: Coins },
    { id: "gems_500", name: "Warrior Pack", gems: 500, price: 19.99, bonus: 50, icon: Sparkles },
    { id: "gems_1200", name: "Hero Pack", gems: 1200, price: 39.99, bonus: 200, icon: Crown },
    { id: "gems_3000", name: "Legend Pack", gems: 3000, price: 99.99, bonus: 700, icon: Package },
  ];

  const handlePurchase = async (packageId: string, packageName: string, price: number) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: { packageId, packageName, price },
      });

      if (error) throw error;

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error("Purchase error:", error);
      toast.error("Failed to initiate purchase. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-16 pb-8">
      <Navigation />
      
      <div className="container mx-auto px-4 py-6">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent animate-shimmer drop-shadow-lg">
            Shop
          </h1>
          <p className="text-muted-foreground text-lg mb-4">
            Purchase gems to enhance your journey
          </p>
          <Badge variant="outline" className="flex items-center gap-2 w-fit mx-auto">
            <Coins className="w-4 h-4 text-accent" />
            Current Balance: {inventory.gems} Gems
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {gemPackages.map((pkg) => {
            const Icon = pkg.icon;
            const totalGems = pkg.gems + (pkg.bonus || 0);
            
            return (
              <Card key={pkg.id} className="p-6 relative overflow-hidden group hover:shadow-xl transition-all">
                {pkg.bonus && (
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-gradient-to-r from-primary to-secondary">
                      +{pkg.bonus} Bonus
                    </Badge>
                  </div>
                )}
                
                <div className="text-center space-y-4">
                  <Icon className="w-16 h-16 mx-auto text-primary group-hover:scale-110 transition-transform" />
                  
                  <div>
                    <h3 className="text-2xl font-bold mb-2">{pkg.name}</h3>
                    <div className="flex items-center justify-center gap-2 text-3xl font-bold text-primary">
                      <Coins className="w-8 h-8" />
                      {totalGems}
                    </div>
                    {pkg.bonus && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {pkg.gems} + {pkg.bonus} bonus gems
                      </p>
                    )}
                  </div>

                  <div className="text-4xl font-bold gradient-primary bg-clip-text text-transparent">
                    ${pkg.price}
                  </div>

                  <Button
                    onClick={() => handlePurchase(pkg.id, pkg.name, pkg.price)}
                    disabled={loading}
                    className="w-full anime-button bg-gradient-to-r from-primary to-secondary"
                    size="lg"
                  >
                    {loading ? "Processing..." : "Purchase"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="mt-12 max-w-2xl mx-auto">
          <Card className="p-6 bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/30">
            <h3 className="font-bold text-xl mb-4 text-center">What can you do with Gems?</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Summon powerful heroines from the portal</li>
              <li>• Purchase enhancement materials for your cards</li>
              <li>• Unlock special equipment and items</li>
              <li>• Participate in exclusive events</li>
              <li>• Speed up progression and unlock premium content</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Shop;
