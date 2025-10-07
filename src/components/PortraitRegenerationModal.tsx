import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Wand2, AlertCircle } from "lucide-react";
import { regenerateAllPortraits } from "@/utils/regenerateAllPortraits";
import { toast } from "sonner";

interface PortraitRegenerationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete?: (updatedPortraits: Map<string, string>) => void;
}

export const PortraitRegenerationModal = ({ isOpen, onClose, onComplete }: PortraitRegenerationModalProps) => {
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentCharacter, setCurrentCharacter] = useState("");
  const [total, setTotal] = useState(0);

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    setProgress(0);
    
    try {
      const updatedPortraits = await regenerateAllPortraits(
        (current, totalCount, characterName) => {
          setProgress((current / totalCount) * 100);
          setCurrentCharacter(characterName);
          setTotal(totalCount);
        },
        (portraits) => {
          toast.success(`Successfully regenerated ${portraits.size} character portraits!`);
          onComplete?.(portraits);
          onClose();
        }
      );
      
      if (!updatedPortraits || updatedPortraits.size === 0) {
        throw new Error("No portraits were regenerated");
      }
      
    } catch (error) {
      console.error("Portrait regeneration error:", error);
      toast.error("Failed to regenerate some portraits. Check console for details.");
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wand2 className="w-5 h-5" />
            Regenerate All Portraits
          </DialogTitle>
          <DialogDescription>
            This will regenerate all character portraits to match the photorealistic style of Cleopatra VII and Wu Zetian.
          </DialogDescription>
        </DialogHeader>

        {!isRegenerating ? (
          <div className="space-y-4">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                This process will take several minutes and consume AI credits. All portraits except Cleopatra and Wu Zetian will be regenerated.
              </AlertDescription>
            </Alert>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={handleRegenerate}>
                <Wand2 className="w-4 h-4 mr-2" />
                Start Regeneration
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Regenerating portraits...</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} />
            </div>

            {currentCharacter && (
              <div className="text-sm text-muted-foreground text-center">
                Processing: <span className="font-medium">{currentCharacter}</span>
                <br />
                <span className="text-xs">
                  (This may take a few minutes for {total} characters)
                </span>
              </div>
            )}

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">
                Please keep this window open. The process cannot be cancelled once started.
              </AlertDescription>
            </Alert>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
