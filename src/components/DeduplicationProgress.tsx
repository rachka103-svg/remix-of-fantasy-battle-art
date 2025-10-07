import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Character } from "@/types/character";
import { Sparkles, CheckCircle } from "lucide-react";

interface DeduplicationProgressProps {
  isOpen: boolean;
  current: number;
  total: number;
  currentCharacter: Character | null;
  isComplete: boolean;
  onClose: () => void;
}

export const DeduplicationProgress = ({
  isOpen,
  current,
  total,
  currentCharacter,
  isComplete,
  onClose
}: DeduplicationProgressProps) => {
  const progress = total > 0 ? (current / total) * 100 : 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isComplete ? (
              <>
                <CheckCircle className="w-6 h-6 text-green-500" />
                Deduplication Complete!
              </>
            ) : (
              <>
                <Sparkles className="w-6 h-6 text-primary animate-pulse" />
                Generating Unique Portraits
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {!isComplete && (
            <>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span className="text-muted-foreground">
                    {current} / {total}
                  </span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              {currentCharacter && (
                <div className="p-4 rounded-lg bg-muted/50 space-y-2">
                  <p className="text-sm font-medium">Currently Processing:</p>
                  <div className="flex items-center gap-3">
                    <img 
                      src={currentCharacter.image} 
                      alt={currentCharacter.name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div>
                      <p className="font-semibold">{currentCharacter.name}</p>
                      <p className="text-xs text-muted-foreground">{currentCharacter.class}</p>
                    </div>
                  </div>
                </div>
              )}

              <p className="text-sm text-muted-foreground text-center">
                Generating unique AI portraits for duplicate characters...
              </p>
            </>
          )}

          {isComplete && (
            <div className="space-y-4">
              <p className="text-center text-muted-foreground">
                All duplicate portraits have been regenerated with unique AI art!
              </p>
              <Button onClick={onClose} className="w-full">
                Done
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
