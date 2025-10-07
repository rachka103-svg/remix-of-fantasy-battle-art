import { useEffect, useState } from "react";
import { Card } from "./ui/card";
import { Progress } from "./ui/progress";
import { Sparkles } from "lucide-react";

interface DeduplicationLoaderProps {
  onComplete: () => void;
}

export const DeduplicationLoader = ({ onComplete }: DeduplicationLoaderProps) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Simulate progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 500);
          return 100;
        }
        return prev + 10;
      });
    }, 300);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 flex items-center justify-center">
      <Card className="p-8 max-w-md w-full mx-4 gradient-card">
        <div className="text-center space-y-4">
          <Sparkles className="w-12 h-12 mx-auto text-primary animate-pulse" />
          <h2 className="text-2xl font-bold gradient-primary bg-clip-text text-transparent">
            Initializing Characters
          </h2>
          <p className="text-muted-foreground">
            Generating unique portraits for all heroes...
          </p>
          <Progress value={progress} className="h-2" />
          <p className="text-sm text-muted-foreground">
            {progress}% Complete
          </p>
        </div>
      </Card>
    </div>
  );
};
