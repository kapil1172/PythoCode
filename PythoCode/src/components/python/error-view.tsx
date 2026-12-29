import { AlertCircle, ChevronDown, Clock3 } from "lucide-react";
import { explainPythonError } from "@/lib/python/error-explainer";
import type { PythonRunError } from "@/lib/python/types";

export function ErrorView({ error }: { error: PythonRunError }) {
  if (error.kind === "timeout") {
    return (
      <div className="border-l-2 border-warning pl-3" role="alert">
        <div className="flex items-center gap-2 font-medium text-warning">
          <Clock3 className="size-4" aria-hidden="true" />
          Run stopped after 5 seconds
        </div>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{error.message}</p>
      </div>
    );
  }

  if (error.kind !== "python") {
    return (
      <div className="border-l-2 border-destructive pl-3" role="alert">
        <div className="flex items-center gap-2 font-medium text-destructive">
          <AlertCircle className="size-4" aria-hidden="true" />
          Python could not start
        </div>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{error.message}</p>
      </div>
    );
  }

  const explanation = explainPythonError(error.traceback ?? error.message);
  return (
    <div className="border-l-2 border-destructive pl-3" role="alert">
      <div className="flex items-start gap-2 font-medium text-destructive">
        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>
          {explanation.title}
          {explanation.line ? ` · line ${explanation.line}` : ""}
        </span>
      </div>
      <p className="mt-2 text-sm leading-6 text-foreground">{explanation.explanation}</p>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">
        <span className="font-medium text-foreground">Try this: </span>
        {explanation.suggestion}
      </p>
      <details className="mt-4 text-sm">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-muted-foreground hover:text-foreground">
          <ChevronDown className="size-4" aria-hidden="true" />
          Original Python traceback ({explanation.exception})
        </summary>
        <pre className="output-scroll mt-3 max-h-56 overflow-auto whitespace-pre-wrap rounded-md bg-secondary p-3 font-mono text-xs leading-5 text-muted-foreground">
          {error.traceback ?? error.message}
        </pre>
      </details>
    </div>
  );
}
