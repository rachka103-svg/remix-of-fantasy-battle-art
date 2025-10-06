import { useState } from "react";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Wand2, Sparkles, Info } from "lucide-react";
import { AIAssetEditor } from "@/components/AIAssetEditor";
import { usePlayerInventory } from "@/hooks/usePlayerInventory";
import { Character } from "@/types/character";
import { toast } from "sonner";

const GenerateCharacters = () => {
  const [showAIEditor, setShowAIEditor] = useState(false);
  const { addCard } = usePlayerInventory();

  const handleImageGenerated = (imageUrl: string, characterData?: Character) => {
    if (characterData) {
      addCard(characterData);
      toast.success(`${characterData.name} has been added to your collection!`);
    }
  };

  return (
    <div className="min-h-screen pt-16 pb-8">
      <Navigation />
      
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent animate-shimmer drop-shadow-lg">
            Character Generator
          </h1>
          <p className="text-muted-foreground text-lg">
            Create unique heroines with AI-generated portraits
          </p>
        </div>

        <Card className="p-6 bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/30 mb-6">
          <div className="flex items-start gap-3">
            <Info className="w-6 h-6 text-primary mt-1" />
            <div>
              <h3 className="font-bold text-lg mb-2">How to Generate Characters</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Click "Generate New Character" to open the AI generator</li>
                <li>• Enter a character name and class (e.g., "Athena", "Goddess of War")</li>
                <li>• Select rarity (affects stats) and role (affects skills)</li>
                <li>• Describe the character's appearance in detail</li>
                <li>• The AI will create a unique portrait and assign stats based on rarity</li>
                <li>• Generated characters are automatically added to your collection!</li>
              </ul>
            </div>
          </div>
        </Card>

        <div className="grid gap-4">
          <Card className="p-6 text-center">
            <Wand2 className="w-16 h-16 mx-auto mb-4 text-primary" />
            <h3 className="text-2xl font-bold mb-2">Ready to Create?</h3>
            <p className="text-muted-foreground mb-6">
              Generate characters with realistic AI-powered portraits
            </p>
            <Button
              onClick={() => setShowAIEditor(true)}
              size="lg"
              className="anime-button bg-gradient-to-r from-primary to-secondary"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Generate New Character
            </Button>
          </Card>

          <Card className="p-6">
            <h3 className="font-bold text-lg mb-4">Tips for Better Results</h3>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>
                <strong className="text-foreground">Be Specific:</strong> Describe hair color, armor style, weapons, and mood
              </p>
              <p>
                <strong className="text-foreground">Rarity Matters:</strong> Legendary characters get the highest stats
              </p>
              <p>
                <strong className="text-foreground">Role Selection:</strong> Choose roles that match your team needs
              </p>
            </div>
          </Card>
        </div>
      </div>

      <AIAssetEditor
        isOpen={showAIEditor}
        onClose={() => setShowAIEditor(false)}
        mode="generate"
        onImageGenerated={handleImageGenerated}
      />
    </div>
  );
};

export default GenerateCharacters;
