import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Navigation from "@/components/Navigation";
import { InitialSummonModal } from "@/components/InitialSummonModal";
import { usePlayerInventory } from "@/hooks/usePlayerInventory";
import { Character } from "@/types/character";
import heroBanner from "@/assets/hero-banner.jpg";
import { Sparkles, Swords, Users } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const Index = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { inventory, addCard } = usePlayerInventory();
  const [showInitialSummon, setShowInitialSummon] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      // Check if player has completed initial summon
      const hasCompletedInitialSummon = localStorage.getItem(`initial_summon_${user.id}`);
      
      if (!hasCompletedInitialSummon && inventory.ownedCards.length === 0) {
        setShowInitialSummon(true);
      } else {
        navigate("/gallery");
      }
    }
  }, [user, loading, navigate, inventory.ownedCards.length]);

  const handleInitialSummonConfirm = (characters: Character[]) => {
    characters.forEach(char => addCard(char));
    if (user) {
      localStorage.setItem(`initial_summon_${user.id}`, "true");
    }
    toast.success(`🎉 Welcome! ${characters.length} heroes added to your roster!`);
    setShowInitialSummon(false);
    navigate("/gallery");
  };

  return (
    <div className="min-h-screen">
      <Navigation />

      <InitialSummonModal 
        isOpen={showInitialSummon}
        onConfirm={handleInitialSummonConfirm}
      />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${heroBanner})` }}>
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/70 to-background" />
        </div>

        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="animate-float">
            <h1 className="text-5xl sm:text-7xl font-bold mb-6 gradient-primary bg-clip-text text-transparent">
              Battle Heroines
            </h1>
            <p className="text-xl sm:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Collect powerful heroines, build your ultimate team, and dominate the battlefield in this epic anime
              strategy game.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button variant="hero" size="lg" onClick={() => navigate("/auth")} className="text-lg">
              <Sparkles className="w-5 h-5" />
              Enter Server
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <FeatureCard
              icon={<Sparkles className="w-8 h-8" />}
              title="Summon Heroes"
              description="Unlock legendary heroines through the mystical gacha system"
            />
            <FeatureCard
              icon={<Users className="w-8 h-8" />}
              title="Build Teams"
              description="Create the perfect squad with unique synergies and abilities"
            />
            <FeatureCard
              icon={<Swords className="w-8 h-8" />}
              title="Epic Battles"
              description="Command your heroines in strategic turn-based combat"
            />
          </div>
        </div>
      </section>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) => (
  <div className="gradient-card p-6 rounded-xl border border-border/50 backdrop-blur-sm hover:border-primary/50 transition-all">
    <div className="text-primary mb-3">{icon}</div>
    <h3 className="text-xl font-bold mb-2">{title}</h3>
    <p className="text-muted-foreground text-sm">{description}</p>
  </div>
);

export default Index;
