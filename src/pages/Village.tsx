import { useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import UserProfile from "@/components/UserProfile";
import VillageArea from "@/components/VillageArea";
import FavoriteCharacterDisplay from "@/components/FavoriteCharacterDisplay";
import { useAuth } from "@/hooks/useAuth";
import { Sparkles, Users, Swords, Library, Trophy, Settings } from "lucide-react";

const Village = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  if (!user) {
    navigate("/auth");
    return null;
  }

  const areas = [
    {
      icon: Sparkles,
      title: "Summon Portal",
      description: "Recruit new heroines",
      onClick: () => navigate("/summon"),
    },
    {
      icon: Users,
      title: "Gallery",
      description: "View your collection",
      onClick: () => navigate("/gallery"),
    },
    {
      icon: Users,
      title: "Team Formation",
      description: "Build your squad",
      onClick: () => navigate("/team"),
    },
    {
      icon: Swords,
      title: "Battle Arena",
      description: "Challenge bosses",
      onClick: () => navigate("/battle"),
    },
    {
      icon: Library,
      title: "Library",
      description: "Learn heroine stories",
      onClick: () => {},
      locked: true,
    },
    {
      icon: Trophy,
      title: "Achievements",
      description: "Track your progress",
      onClick: () => {},
      locked: true,
    },
  ];

  return (
    <div className="min-h-screen pt-16">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        {/* User Profile Section */}
        <div className="mb-8">
          <UserProfile user={user} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Favorite Character Display */}
          <div className="lg:col-span-1">
            <FavoriteCharacterDisplay user={user} />
          </div>

          {/* Village Areas */}
          <div className="lg:col-span-2">
            <h2 className="text-3xl font-bold mb-6 gradient-anime bg-clip-text text-transparent text-center">
              Village Hub
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {areas.map((area, index) => (
                <VillageArea key={index} {...area} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Village;
