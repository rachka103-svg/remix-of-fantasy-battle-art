import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface DialogueLine {
  speaker: string;
  text: string;
  avatar?: string;
}

interface CampaignDialogueProps {
  isOpen: boolean;
  dialogue: DialogueLine[];
  onComplete: () => void;
  isBossCutscene?: boolean;
}

export const CampaignDialogue = ({ 
  isOpen, 
  dialogue, 
  onComplete,
  isBossCutscene = false 
}: CampaignDialogueProps) => {
  const [currentLine, setCurrentLine] = useState(0);
  const [isTyping, setIsTyping] = useState(true);
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    if (!isOpen || currentLine >= dialogue.length) return;

    setIsTyping(true);
    setDisplayedText("");
    
    const text = dialogue[currentLine].text;
    let index = 0;
    
    const typingInterval = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.substring(0, index + 1));
        index++;
      } else {
        setIsTyping(false);
        clearInterval(typingInterval);
      }
    }, 30);

    return () => clearInterval(typingInterval);
  }, [currentLine, isOpen, dialogue]);

  const handleNext = () => {
    if (isTyping) {
      setDisplayedText(dialogue[currentLine].text);
      setIsTyping(false);
    } else if (currentLine < dialogue.length - 1) {
      setCurrentLine(currentLine + 1);
    } else {
      setCurrentLine(0);
      onComplete();
    }
  };

  if (!isOpen || dialogue.length === 0) return null;

  const current = dialogue[currentLine];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onComplete()}>
      <DialogContent className={`max-w-4xl ${isBossCutscene ? 'border-4 border-amber-500 bg-gradient-to-b from-background/95 to-primary/5' : ''}`}>
        <div className="space-y-6">
          {isBossCutscene && (
            <div className="text-center">
              <h2 className="text-3xl font-bold text-amber-500 animate-pulse">
                ⚔️ BOSS ENCOUNTER ⚔️
              </h2>
            </div>
          )}
          
          <Card className="p-6 bg-muted/50">
            <div className="flex items-start gap-4">
              {current.avatar && (
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-2xl">
                  {current.avatar}
                </div>
              )}
              <div className="flex-1 space-y-2">
                <h3 className="font-bold text-lg text-primary">{current.speaker}</h3>
                <p className="text-foreground min-h-[60px]">
                  {displayedText}
                  {isTyping && <span className="animate-pulse">▊</span>}
                </p>
              </div>
            </div>
          </Card>

          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">
              {currentLine + 1} / {dialogue.length}
            </span>
            <Button onClick={handleNext} size="lg">
              {isTyping ? "Skip" : currentLine < dialogue.length - 1 ? "Next" : "Continue"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
