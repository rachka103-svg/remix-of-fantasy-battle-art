import { useState } from "react";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DeduplicationProgress } from "@/components/DeduplicationProgress";
import { findDuplicates, fixDuplicateCharacters } from "@/utils/deduplicateCharacters";
import { historicalCharacters } from "@/data/historicalCharacters";
import { Character } from "@/types/character";
import { toast } from "sonner";
import { Sparkles, AlertTriangle, CheckCircle } from "lucide-react";

const Admin = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, character: null as Character | null });
  const [isComplete, setIsComplete] = useState(false);

  const { duplicateImages, duplicateNames, hasDuplicates } = findDuplicates(historicalCharacters);

  const handleFixDuplicates = async () => {
    setIsProcessing(true);
    setShowProgress(true);
    setIsComplete(false);
    
    try {
      await fixDuplicateCharacters(
        historicalCharacters,
        (current, total, character) => {
          setProgress({ current, total, character });
        }
      );
      
      setIsComplete(true);
      toast.success("All duplicates fixed! Refresh the page to see changes.");
    } catch (error) {
      console.error("Error fixing duplicates:", error);
      toast.error("Failed to fix some duplicates. Check console for details.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen pt-16 pb-8">
      <Navigation />
      
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent animate-shimmer">
            Character Management
          </h1>
          <p className="text-muted-foreground text-lg">
            Manage and optimize character data
          </p>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {hasDuplicates ? (
                  <AlertTriangle className="w-5 h-5 text-yellow-500" />
                ) : (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                )}
                Duplicate Detection
              </CardTitle>
              <CardDescription>
                Automatically detect and fix duplicate character portraits and names
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground mb-1">Duplicate Portraits</p>
                  <p className="text-2xl font-bold">
                    {duplicateImages.length}
                    <span className="text-sm text-muted-foreground ml-2">
                      / {historicalCharacters.length} total
                    </span>
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground mb-1">Duplicate Names</p>
                  <p className="text-2xl font-bold">
                    {duplicateNames.length}
                    <span className="text-sm text-muted-foreground ml-2">
                      / {historicalCharacters.length} total
                    </span>
                  </p>
                </div>
              </div>

              {hasDuplicates && (
                <>
                  <div className="space-y-2">
                    <p className="text-sm font-semibold">Affected Characters:</p>
                    <div className="flex flex-wrap gap-2">
                      {[...new Set([...duplicateImages, ...duplicateNames])]
                        .slice(0, 10)
                        .map(char => (
                          <Badge key={char.id} variant="outline">
                            {char.name}
                          </Badge>
                        ))}
                      {[...duplicateImages, ...duplicateNames].length > 10 && (
                        <Badge variant="outline">
                          +{[...duplicateImages, ...duplicateNames].length - 10} more
                        </Badge>
                      )}
                    </div>
                  </div>

                  <Button
                    onClick={handleFixDuplicates}
                    disabled={isProcessing}
                    className="w-full anime-button bg-gradient-to-r from-primary to-secondary"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    {isProcessing ? "Processing..." : "Generate Unique Portraits"}
                  </Button>

                  <p className="text-xs text-muted-foreground text-center">
                    This will use AI to generate unique portraits for all duplicate characters
                  </p>
                </>
              )}

              {!hasDuplicates && (
                <div className="text-center py-6">
                  <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-500" />
                  <p className="font-semibold text-lg mb-1">All Clear!</p>
                  <p className="text-sm text-muted-foreground">
                    No duplicate portraits or names detected
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <DeduplicationProgress
        isOpen={showProgress}
        current={progress.current}
        total={progress.total}
        currentCharacter={progress.character}
        isComplete={isComplete}
        onClose={() => setShowProgress(false)}
      />
    </div>
  );
};

export default Admin;
