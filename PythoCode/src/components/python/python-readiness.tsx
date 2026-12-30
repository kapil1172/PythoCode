import { useSyncExternalStore } from "react";
import { pythonExecutionService } from "@/lib/python/execution-service";

export function PythonReadiness() {
  const status = useSyncExternalStore(
    pythonExecutionService.subscribe,
    pythonExecutionService.getPreparation,
    () => "idle" as const,
  );
  if (status !== "error") return null;
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground" role="alert">
      Python couldn’t load.
      <button
        type="button"
        className="rounded text-primary underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => pythonExecutionService.prepare()}
      >
        Retry
      </button>
    </div>
  );
}
