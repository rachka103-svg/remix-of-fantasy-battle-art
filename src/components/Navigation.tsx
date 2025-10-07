import { SaveProgressButton } from "./SaveProgressButton";
import { Link, useLocation } from "react-router-dom";
import { Swords, Users, Sparkles, BookOpen, Shield, Trophy, Calendar, Award, Menu, LogOut, User, ShoppingCart, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import AIGuideChat from "./AIGuideChat";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

const Navigation = () => {
  const location = useLocation();
  const { user, signOut } = useAuth();
  
  const links = [
    { to: "/", label: "Home", icon: Swords },
    { to: "/gallery", label: "Gallery", icon: BookOpen },
    { to: "/summon", label: "Summon", icon: Sparkles },
    { to: "/team", label: "Team", icon: Users },
    { to: "/campaign", label: "Campaign", icon: Shield },
    { to: "/arena", label: "Arena", icon: Trophy },
    { to: "/events", label: "Events", icon: Calendar },
    { to: "/leaderboard", label: "Ranks", icon: Award },
    { to: "/shop", label: "Shop", icon: ShoppingCart },
    { to: "/equipment-gacha", label: "Equipment", icon: Package },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-card/80 border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem asChild>
                    <Link to="/shop" className="flex items-center gap-2 cursor-pointer">
                      <ShoppingCart className="w-4 h-4" />
                      Shop
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={signOut} className="text-destructive">
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            {!user && (
              <Link to="/auth">
                <Button variant="ghost" size="icon">
                  <User className="w-5 h-5" />
                </Button>
              </Link>
            )}
            <Sparkles className="w-6 h-6 text-primary animate-pulse" />
            <h1 className="text-2xl font-bold gradient-primary bg-clip-text text-transparent">
              Battle Heroines
            </h1>
          </div>
          
          <div className="hidden md:flex items-center gap-2">
            <SaveProgressButton />
          </div>
          
          <div className="flex gap-1 items-center">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg transition-all",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{link.label}</span>
                </Link>
              );
            })}
            <AIGuideChat />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
