import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Eraser,
  ListTree,
  LoaderCircle,
  Play,
  RotateCcw,
  Square,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CodeEditor } from "./code-editor";
import { ErrorView } from "./error-view";
import { StepVisualizer } from "./step-visualizer";
import { pythonExecutionService } from "@/lib/python/execution-service";
import type { PythonRunError, TraceStep } from "@/lib/python/types";

interface CodeRunnerProps {
  initialCode: string;
  code?: string;
  onCodeChange?(code: string): void;
  testCode?: string;
  onTestSuccess?(): void;
  onTestError?(error: PythonRunError): void;
  expectedOutput?: string | undefined;
  canTrace?: boolean | undefined;
  playground?: boolean;
  resetKey?: string;
  placeholder?: string;
  ariaLabel?: string;
  hideTrace?: boolean;
}

type RunState = "idle" | "preparing" | "running" | "input" | "success" | "error" | "stopped";

export function CodeRunner({
  initialCode,
  code,
  onCodeChange,
  testCode,
  onTestSuccess,
  onTestError,
  expectedOutput,
  canTrace = true,
  playground = false,
  resetKey = "",
  placeholder,
  ariaLabel,
  hideTrace = false,
}: CodeRunnerProps) {
  const [internalCode, setInternalCode] = useState(initialCode);
  const [input, setInput] = useState("");
  const [runState, setRunState] = useState<RunState>("idle");
  const [stdout, setStdout] = useState("");
  const [stderr, setStderr] = useState("");
  const [error, setError] = useState<PythonRunError | undefined>();
  const [steps, setSteps] = useState<TraceStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [truncated, setTruncated] = useState(false);
  const runId = useRef<string | undefined>(undefined);
  const [executedCode, setExecutedCode] = useState(initialCode);
  const currentCodeRef = useRef(code ?? internalCode);
  const currentCode = code ?? internalCode;
  currentCodeRef.current = currentCode;
  const busy = runState === "preparing" || runState === "running" || runState === "input";
  const hasCode = currentCode.split(/\r?\n/).some((line) => {
    const trimmed = line.trim();
    return trimmed.length > 0 && !trimmed.startsWith("#");
  });

  useEffect(() => {
    if (runId.current) pythonExecutionService.stop(runId.current);
    setInput("");
    setInternalCode(initialCode);
    setRunState("idle");
    setStdout("");
    setStderr("");
    setError(undefined);
    setSteps([]);
    setCurrentStep(0);
    setTruncated(false);
    setExecutedCode(initialCode);
  }, [initialCode, resetKey]);

  useEffect(
    () => () => {
      if (runId.current) pythonExecutionService.stop(runId.current);
    },
    [],
  );

  const updateCode = (next: string) => {
    setInternalCode(next);
    onCodeChange?.(next);
  };

  const clearOutput = () => {
    setStdout("");
    setStderr("");
    setError(undefined);
    setSteps([]);
    setCurrentStep(0);
    setRunState("idle");
  };

  const reset = () => {
    updateCode(initialCode);
    clearOutput();
  };

  const run = (mode: "run" | "trace") => {
    if (busy || !currentCodeRef.current.trim()) return;
    setRunState("preparing");
    setStdout("");
    setStderr("");
    setError(undefined);
    setSteps([]);
    setCurrentStep(0);
    setTruncated(false);
    setExecutedCode(currentCodeRef.current);
    runId.current = pythonExecutionService.run(
      { code: currentCodeRef.current, mode, ...(testCode && mode === "run" ? { testCode } : {}) },
      {
        onStatus: (status) => setRunState(status),
        onStdout: (text) => setStdout((previous) => previous + text),
        onStderr: (text) => setStderr((previous) => previous + text),
        onDone: (result) => {
          setRunState("success");
          if (result.steps) {
            setSteps(result.steps);
            setTruncated(result.truncated ?? false);
          }
          if (testCode && mode === "run") onTestSuccess?.();
        },
        onError: (nextError) => {
          setError(nextError);
          setRunState("error");
          if (testCode && mode === "run") onTestError?.(nextError);
        },
        onStopped: () => setRunState("stopped"),
        onInput: () => setInput(""),
      },
    );
  };

  const stop = () => pythonExecutionService.stop(runId.current);
  const editor = (
    <div
      className="min-w-0 space-y-3"
      onKeyDown={(event) => {
        if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
          event.preventDefault();
          run("run");
        }
      }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          onClick={() => run("run")}
          disabled={busy || !hasCode}
          title={hasCode ? "Run (Ctrl/Cmd + Enter)" : "Type some code first"}
        >
          {busy ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : (
            <Play aria-hidden="true" />
          )}
          Run
        </Button>
        {canTrace && !hideTrace ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => run("trace")}
            disabled={busy || !hasCode}
          >
            <ListTree aria-hidden="true" />
            Step through
          </Button>
        ) : null}
        {busy ? (
          <Button size="sm" variant="outline" onClick={stop}>
            <Square aria-hidden="true" />
            Stop
          </Button>
        ) : null}
        <Button size="sm" variant="ghost" onClick={clearOutput} disabled={busy}>
          <Eraser aria-hidden="true" />
          Clear
        </Button>
        <Button size="sm" variant="ghost" onClick={reset} disabled={busy}>
          <RotateCcw aria-hidden="true" />
          Reset
        </Button>
        <span className="ml-auto hidden text-xs text-muted-foreground sm:inline">
          Ctrl/Cmd + Enter to run
        </span>
      </div>
      <CodeEditor
        value={currentCode}
        onChange={updateCode}
        highlightLine={steps[currentStep]?.line}
        placeholder={placeholder}
        ariaLabel={
          ariaLabel ?? (playground ? "Python playground editor" : "Editable Python example")
        }
      />
    </div>
  );

  const output = (
    <div className="output-panel game-card min-w-0 p-4" aria-live="polite" aria-atomic="false">
      <div className="flex items-center justify-between gap-3 border-b pb-3">
        <h3 className="text-sm font-semibold">Output</h3>
        {runState === "preparing" ? (
          <span className="text-xs text-muted-foreground">Preparing Python…</span>
        ) : null}
        {runState === "input" ? (
          <span className="text-xs text-primary">Waiting for input</span>
        ) : null}
        {runState === "running" ? (
          <span className="text-xs text-muted-foreground">Running…</span>
        ) : null}
        {runState === "success" ? (
          <span className="flex items-center gap-1 text-xs text-success">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            {testCode ? "Checks passed" : "Finished"}
          </span>
        ) : null}
      </div>
      <div className="space-y-4 pt-4">
        {runState === "idle" && !stdout && !stderr && !error ? (
          <p className="text-sm text-muted-foreground">Run your code to see the output.</p>
        ) : null}
        {runState === "stopped" ? (
          <p className="text-sm text-muted-foreground">Run stopped.</p>
        ) : null}
        {stdout ? (
          <pre className="output-scroll max-h-72 overflow-auto whitespace-pre-wrap font-mono text-sm leading-6 text-foreground">
            {stdout}
          </pre>
        ) : null}
        {runState === "input" ? (
          <form
            className="flex items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (runId.current) pythonExecutionService.submitInput(runId.current, input);
              setRunState("running");
              setInput("");
            }}
          >
            <span className="font-mono text-primary" aria-hidden="true">
              &gt;
            </span>
            <input
              autoFocus
              aria-label="Console input"
              value={input}
              maxLength={16000}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Type your answer…"
              className="min-w-0 flex-1 rounded-md border bg-secondary px-3 py-2 font-mono text-sm focus:outline-hidden focus:ring-2 focus:ring-ring"
            />
            <Button type="submit" size="sm" variant="outline">
              Send
            </Button>
          </form>
        ) : null}
        {stderr ? (
          <pre className="output-scroll max-h-48 overflow-auto whitespace-pre-wrap font-mono text-sm leading-6 text-destructive">
            {stderr}
          </pre>
        ) : null}
        {error ? <ErrorView error={error} /> : null}
        {expectedOutput &&
        !stdout &&
        !error &&
        runState !== "preparing" &&
        runState !== "running" ? (
          <p className="text-xs text-muted-foreground">
            Expected output: <code className="font-mono">{expectedOutput}</code>
          </p>
        ) : null}
      </div>
    </div>
  );

  return (
    <section
      className="space-y-4"
      aria-label={playground ? "Python playground" : "Runnable Python example"}
    >
      <div
        className={
          playground
            ? "playground grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]"
            : "space-y-4"
        }
      >
        {editor}
        {output}
      </div>
      {steps.length ? (
        <StepVisualizer
          code={executedCode}
          steps={steps}
          currentStep={currentStep}
          onStepChange={setCurrentStep}
          truncated={truncated}
        />
      ) : null}
    </section>
  );
}
