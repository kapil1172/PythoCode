import { useSyncExternalStore } from "react";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { pythonExecutionService } from "@/lib/python/execution-service";

export function PythonReadiness() {
  const status = useSyncExternalStore(pythonExecutionService.subscribe, pythonExecutionService.getPreparation, () => "idle" as const);
  return <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground" role="status">
    {status === "ready" ? <><CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />Python ready</> : status === "error" ? <>Python couldn’t load.<button type="button" className="rounded text-primary underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring" onClick={() => pythonExecutionService.prepare()}>Retry Python</button></> : status === "idle" ? <>Python loads when you run.</> : <><LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />Loading Python in the background…</>}
  </div>;
}