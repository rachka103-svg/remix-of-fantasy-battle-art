import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Save, CheckCircle, Loader2 } from "lucide-react";
import { useAutoSave } from "@/hooks/useAutoSave";
import { format } from "date-fns";

interface SaveProgressButtonProps {
  className?: string;
}

export const SaveProgressButton = ({ className }: SaveProgressButtonProps) => {
  const { manualSave, isSaving, lastSaved, hasPendingChanges } = useAutoSave();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Button
        onClick={manualSave}
        disabled={isSaving || !hasPendingChanges}
        variant="outline"
        size="sm"
        className="gap-2"
      >
        {isSaving ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Save className="w-4 h-4" />
            Save Progress
          </>
        )}
      </Button>
      
      {lastSaved && (
        <Badge variant="outline" className="gap-1">
          <CheckCircle className="w-3 h-3 text-green-500" />
          <span className="text-xs">
            Saved {format(lastSaved, "HH:mm:ss")}
          </span>
        </Badge>
      )}
      
      {hasPendingChanges && !isSaving && (
        <Badge variant="outline" className="text-xs text-amber-500">
          Unsaved changes
        </Badge>
      )}
    </div>
  );
};
