import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Wand2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface AIAssetEditorProps {
  isOpen: boolean;
  onClose: () => void;
  onImageGenerated?: (imageUrl: string) => void;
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
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }

    setIsGenerating(true);
    try {
      const enhancedPrompt = mode === "generate" 
        ? `Create a realistic, photorealistic portrait of ${prompt}. Ultra high quality, detailed, cinematic lighting, professional photography style.`
        : prompt;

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

  const handleUse = () => {
    if (generatedImage && onImageGenerated) {
      onImageGenerated(generatedImage);
      toast.success("Image applied!");
      onClose();
    }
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
          <div className="space-y-2">
            <label className="text-sm font-semibold">
              {mode === "generate" ? "Describe the character or asset:" : "How should we edit this image?"}
            </label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={mode === "generate" 
                ? "e.g., A fierce warrior queen with flowing dark hair, wearing golden armor..."
                : "e.g., Add a crown, change the background to sunset, make the armor silver..."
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
