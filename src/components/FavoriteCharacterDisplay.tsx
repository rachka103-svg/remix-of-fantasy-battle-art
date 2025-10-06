import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { historicalCharacters } from "@/data/historicalCharacters";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { Heart, Edit } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import CharacterCard from "./CharacterCard";
import { toast } from "sonner";

interface FavoriteCharacterDisplayProps {
  user: User;
}

const FavoriteCharacterDisplay = ({ user }: FavoriteCharacterDisplayProps) => {
  const [favoriteCharId, setFavoriteCharId] = useState<string | null>(null);
  const [showSelector, setShowSelector] = useState(false);

  useEffect(() => {
    const fetchFavorite = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("favorite_character_id")
        .eq("user_id", user.id)
        .single();
      
      if (data?.favorite_character_id) {
        setFavoriteCharId(data.favorite_character_id);
      }
    };

    fetchFavorite();
  }, [user.id]);

  const favoriteCharacter = favoriteCharId 
    ? historicalCharacters.find(c => c.id === favoriteCharId) 
    : null;

  const handleSelectCharacter = async (charId: string) => {
    const { error } = await supabase
      .from("profiles")
      .update({ favorite_character_id: charId })
      .eq("user_id", user.id);

    if (error) {
      toast.error("Failed to update favorite character");
    } else {
      setFavoriteCharId(charId);
      setShowSelector(false);
      toast.success("Favorite character updated!");
    }
  };

  return (
    <>
      <Card className="anime-card p-6 relative overflow-hidden glow-anime">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold gradient-anime bg-clip-text text-transparent flex items-center gap-2">
            <Heart className="w-6 h-6 text-primary fill-primary" />
            Favorite Heroine
          </h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSelector(true)}
            className="anime-button"
          >
            <Edit className="w-4 h-4" />
          </Button>
        </div>

        {favoriteCharacter ? (
          <div className="relative aspect-[3/4] rounded-xl overflow-hidden group">
            <img
              src={favoriteCharacter.image}
              alt={favoriteCharacter.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <h3 className="text-2xl font-bold text-foreground mb-1">
                {favoriteCharacter.name}
              </h3>
              <p className="text-sm text-muted-foreground">{favoriteCharacter.role}</p>
            </div>
          </div>
        ) : (
          <div 
            className="aspect-[3/4] rounded-xl border-2 border-dashed border-primary/30 flex items-center justify-center cursor-pointer hover:border-primary/60 transition-colors"
            onClick={() => setShowSelector(true)}
          >
            <div className="text-center">
              <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">Select your favorite</p>
            </div>
          </div>
        )}
      </Card>

      <Dialog open={showSelector} onOpenChange={setShowSelector}>
        <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Select Your Favorite Heroine</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mt-4">
            {historicalCharacters.map((character) => (
              <CharacterCard
                key={character.id}
                character={character}
                onClick={() => handleSelectCharacter(character.id)}
                selected={character.id === favoriteCharId}
              />
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default FavoriteCharacterDisplay;
