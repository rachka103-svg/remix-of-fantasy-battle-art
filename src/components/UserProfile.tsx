import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { Coins, Star, Trophy } from "lucide-react";

interface UserProfileProps {
  user: User;
}

interface Profile {
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  favorite_character_id: string | null;
}

const UserProfile = ({ user }: UserProfileProps) => {
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();
      
      if (data) setProfile(data);
    };

    fetchProfile();
  }, [user.id]);

  return (
    <Card className="anime-card p-4 glow-anime">
      <div className="flex items-center gap-3">
        <Avatar className="h-14 w-14 border-2 border-primary">
          <AvatarImage src={profile?.avatar_url || ""} />
          <AvatarFallback className="bg-gradient-anime text-primary-foreground font-bold">
            {(profile?.display_name || profile?.username || "Player").charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1">
          <h3 className="font-bold text-lg gradient-anime bg-clip-text text-transparent">
            {profile?.display_name || profile?.username || "Player"}
          </h3>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Trophy className="w-3 h-3 text-accent" />
              <span>Lv.1</span>
            </div>
            <div className="flex items-center gap-1">
              <Coins className="w-3 h-3 text-accent" />
              <span>1000</span>
            </div>
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 text-accent" />
              <span>100</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default UserProfile;
