import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Wand2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Character, Rarity, Role, Element } from "@/types/character";
import { getSkillsForRole } from "@/data/skills";

interface AIAssetEditorProps {
  isOpen: boolean;
  onClose: () => void;
  onImageGenerated?: (imageUrl: string, characterData?: Character) => void;
  currentImageUrl?: string;
  mode?: "generate" | "edit";
}

export const AIAssetEditor = ({ 
  isOpen, 
  onClose, 
  onImageGenerated, 
  currentImageUrl,
  mode = "generate" 
}: AIAssetEditorProps) => {
  const [prompt, setPrompt] = useState("");
  const [characterName, setCharacterName] = useState("");
  const [characterClass, setCharacterClass] = useState("");
  const [rarity, setRarity] = useState<Rarity>("Rare");
  const [role, setRole] = useState<Role>("Warrior");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }

    if (mode === "generate" && (!characterName.trim() || !characterClass.trim())) {
      toast.error("Please enter character name and class");
      return;
    }

    setIsGenerating(true);
    try {
      const styleGuide = "Photorealistic portrait style with cinematic lighting, professional studio photography, detailed features, ultra high quality";
      const enhancedPrompt = mode === "generate" 
        ? `${styleGuide}. ${prompt}`
        : `${styleGuide}. Modify the existing portrait: ${prompt}`;

      const { data, error } = await supabase.functions.invoke('ai-asset-editor', {
        body: { 
          prompt: enhancedPrompt,
          mode,
          imageUrl: mode === "edit" ? currentImageUrl : undefined
        }
      });

      if (error) throw error;

      if (data?.imageUrl) {
        setGeneratedImage(data.imageUrl);
        toast.success(mode === "generate" ? "Image generated!" : "Image edited!");
      }
    } catch (error) {
      console.error("Generation error:", error);
      toast.error("Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const createCharacterFromGeneration = (): Character => {
    const baseStats = {
      Common: { hp: 800, attack: 80, defense: 60, speed: 70, critRate: 10 },
      Rare: { hp: 1200, attack: 120, defense: 90, speed: 85, critRate: 15 },
      Epic: { hp: 1800, attack: 180, defense: 135, speed: 100, critRate: 20 },
      Legendary: { hp: 2500, attack: 250, defense: 180, speed: 120, critRate: 25 },
    };

    const basePowers = {
      Common: 6000,
      Rare: 7000,
      Epic: 8000,
      Legendary: 9500,
    };

    const elements: Element[] = ["Fire", "Water", "Earth", "Wind", "Light", "Dark"];
    const randomElement = elements[Math.floor(Math.random() * elements.length)];

    return {
      id: `generated_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: characterName,
      rarity,
      class: characterClass,
      role,
      element: randomElement,
      power: basePowers[rarity] + Math.floor(Math.random() * 500),
      image: generatedImage!,
      level: 1,
      maxLevel: rarity === "Legendary" ? 100 : rarity === "Epic" ? 80 : rarity === "Rare" ? 60 : 40,
      stars: 1, // Default stars
      experience: 0,
      skills: getSkillsForRole(role, rarity),
      equipment: {
        weapon: undefined,
        armor: undefined,
        accessory: undefined,
      },
      stats: baseStats[rarity],
      personality: `A ${rarity.toLowerCase()} ${role.toLowerCase()} with unique abilities. ${prompt}`,
      affection: 0,
    };
  };

  const handleUse = () => {
    if (generatedImage && onImageGenerated) {
      onImageGenerated(generatedImage, mode === "generate" ? createCharacterFromGeneration() : undefined);
      onClose();
      resetForm();
    }
  };

  const resetForm = () => {
    setPrompt("");
    setCharacterName("");
    setCharacterClass("");
    setGeneratedImage(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Wand2 className="w-6 h-6 text-primary" />
            AI Asset {mode === "generate" ? "Generator" : "Editor"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {mode === "generate" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Character Name*</label>
                  <Input
                    value={characterName}
                    onChange={(e) => setCharacterName(e.target.value)}
                    placeholder="e.g., Valkyrie Queen"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Class*</label>
                  <Input
                    value={characterClass}
                    onChange={(e) => setCharacterClass(e.target.value)}
                    placeholder="e.g., Divine Warrior"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Rarity</label>
                  <Select value={rarity} onValueChange={(v) => setRarity(v as Rarity)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Common">Common</SelectItem>
                      <SelectItem value="Rare">Rare</SelectItem>
                      <SelectItem value="Epic">Epic</SelectItem>
                      <SelectItem value="Legendary">Legendary</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Role</label>
                  <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Tank">Tank</SelectItem>
                      <SelectItem value="Warrior">Warrior</SelectItem>
                      <SelectItem value="Mage">Mage</SelectItem>
                      <SelectItem value="Archer">Archer</SelectItem>
                      <SelectItem value="Assassin">Assassin</SelectItem>
                      <SelectItem value="Support">Support</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </>
          )}

          <div className="space-y-2">
            <label className="text-sm font-semibold">
              {mode === "generate" ? "Describe the character's appearance*" : "Describe the changes*"}
            </label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={mode === "generate" 
                ? "e.g., A fierce warrior queen with flowing dark hair, golden armor, and glowing eyes"
                : "e.g., Add a crown, change hair to red, make armor silver, add magical glow, change background to sunset"
              }
              rows={4}
              className="resize-none"
            />
          </div>

          {currentImageUrl && mode === "edit" && (
            <div className="space-y-2">
              <label className="text-sm font-semibold">Current Image:</label>
              <img src={currentImageUrl} alt="Current" className="w-full rounded-lg border-2 border-border" />
            </div>
          )}

          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="w-full anime-button"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {mode === "generate" ? "Generating..." : "Editing..."}
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                {mode === "generate" ? "Generate" : "Edit"} with AI
              </>
            )}
          </Button>

          {generatedImage && (
            <div className="space-y-3 animate-in fade-in duration-500">
              <label className="text-sm font-semibold">Generated Result:</label>
              <img src={generatedImage} alt="Generated" className="w-full rounded-lg border-2 border-primary glow-primary" />
              <div className="flex gap-2">
                <Button onClick={handleUse} className="flex-1">
                  Use This Image
                </Button>
                <Button onClick={() => setGeneratedImage(null)} variant="outline" className="flex-1">
                  Generate Another
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
