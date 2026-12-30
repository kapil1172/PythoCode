import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TraceStep } from "@/lib/python/types";

interface StepVisualizerProps {
  code: string;
  steps: TraceStep[];
  currentStep: number;
  onStepChange(step: number): void;
  truncated?: boolean;
}

export function StepVisualizer({
  code,
  steps,
  currentStep,
  onStepChange,
  truncated = false,
}: StepVisualizerProps) {
  const step = steps[currentStep];
  const lines = code.split("\n");
  if (!step) {
    return (
      <p className="text-sm text-muted-foreground">
        No executable lines were recorded. Add a Python statement and try again.
      </p>
    );
  }
  const variables = Object.entries(step.variables);
  return (
    <section className="border-t pt-5" aria-label="Step-through visualiser">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold">Watch the program work</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Step {currentStep + 1} of {steps.length} · Python line {step.line}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => onStepChange(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
            aria-label="Previous execution step"
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => onStepChange(Math.min(steps.length - 1, currentStep + 1))}
            disabled={currentStep >= steps.length - 1}
            aria-label="Next execution step"
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </div>
      <label
        className="mt-4 block text-xs font-medium text-muted-foreground"
        htmlFor="execution-step"
      >
        Execution step
      </label>
      <input
        id="execution-step"
        type="range"
        min={0}
        max={Math.max(0, steps.length - 1)}
        value={currentStep}
        onChange={(event) => onStepChange(Number(event.target.value))}
        className="mt-2 w-full accent-primary"
      />
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 overflow-hidden rounded-md border bg-secondary">
          <div className="border-b px-3 py-2 text-xs font-medium text-muted-foreground">
            Current line
          </div>
          <ol className="output-scroll max-h-64 overflow-auto py-2 font-mono text-xs leading-6">
            {lines.map((line, index) => (
              <li
                key={`${index}-${line}`}
                className={`grid grid-cols-[2.5rem_1fr] px-2 ${index + 1 === step.line ? "bg-code-line text-foreground" : "text-muted-foreground"}`}
              >
                <span className="select-none pr-2 text-right opacity-60">{index + 1}</span>
                <code className="whitespace-pre-wrap">{line || " "}</code>
              </li>
            ))}
          </ol>
        </div>
        <div className="min-w-0 overflow-hidden rounded-md border">
          <div className="border-b px-3 py-2 text-xs font-medium text-muted-foreground">
            Variables at this step
          </div>
          {variables.length ? (
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">Name</th>
                  <th className="px-3 py-2 font-medium">Value</th>
                </tr>
              </thead>
              <tbody>
                {variables.map(([name, value]) => (
                  <tr key={name} className="border-t">
                    <td className="px-3 py-2 font-mono text-xs text-primary">{name}</td>
                    <td className="max-w-48 break-words px-3 py-2 font-mono text-xs">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="p-3 text-sm text-muted-foreground">
              No variables have been created on this line yet.
            </p>
          )}
        </div>
      </div>
      {truncated ? (
        <p className="mt-3 text-xs text-warning">
          The visualiser stopped recording after 500 steps to keep this run safe.
        </p>
      ) : null}
    </section>
  );
}
