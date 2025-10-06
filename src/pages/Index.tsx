import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import heroBanner from "@/assets/hero-banner.jpg";
import { Sparkles, Swords, Users } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroBanner})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/70 to-background" />
        </div>
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="animate-float">
            <h1 className="text-5xl sm:text-7xl font-bold mb-6 gradient-primary bg-clip-text text-transparent">
              Battle Heroines
            </h1>
            <p className="text-xl sm:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Collect powerful heroines, build your ultimate team, and dominate the battlefield in this epic anime strategy game.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button
              variant="hero"
              size="lg"
              onClick={() => navigate("/summon")}
              className="text-lg"
            >
              <Sparkles className="w-5 h-5" />
              Start Summoning
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate("/gallery")}
              className="text-lg border-primary/50 hover:bg-primary/10"
            >
              View Gallery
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
