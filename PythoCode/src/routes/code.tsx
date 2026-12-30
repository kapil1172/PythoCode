import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CodeRunner } from "@/components/python/code-runner";
import { PythonReadiness } from "@/components/python/python-readiness";
import { useProgress } from "@/components/learning/progress-provider";
import { PLAYGROUND_SAMPLES } from "@/data/playground-samples";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/code")({
  head: () => ({
    meta: [
      { title: "Code · PythoCode" },
      {
        name: "description",
        content:
          "Write and run real Python in a browser playground with CodeMirror and step-through debugging.",
      },
      { property: "og:title", content: "Code · PythoCode" },
      {
        property: "og:description",
        content: "A real Python playground with editable code and a visualiser.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CodePage,
});

function CodePage() {
  const { state, setPlaygroundCode } = useProgress();
  const [sampleId, setSampleId] = useState("");
  const sample = PLAYGROUND_SAMPLES.find((item) => item.id === sampleId);
  return (
    <div className="page-container max-w-7xl">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Python playground</h1>
          <p className="mt-3 text-muted-foreground">
            Write, run, explore. Your code saves automatically.
          </p>
        </div>
        <div className="w-full sm:w-64">
          <label
            className="mb-2 block text-xs font-medium text-muted-foreground"
            htmlFor="sample-programs"
          >
            Sample programs
          </label>
          <Select value={sampleId} onValueChange={setSampleId}>
            <SelectTrigger id="sample-programs" aria-label="Sample programs">
              <SelectValue placeholder="Choose a sample" />
            </SelectTrigger>
            <SelectContent>
              {PLAYGROUND_SAMPLES.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="mt-4">
        <PythonReadiness />
      </div>
      {sample ? (
        <div className="mt-4 rounded-md border bg-secondary/60 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Example code to type
          </p>
          <pre className="output-scroll mt-2 overflow-auto font-mono text-xs leading-5 text-foreground">
            <code>{sample.code}</code>
          </pre>
          <p className="mt-2 text-xs text-muted-foreground">
            Type this example into the editor yourself, then press Run.
          </p>
        </div>
      ) : null}
      <div className="mt-6">
        <CodeRunner
          initialCode=""
          code={state.playgroundCode}
          onCodeChange={setPlaygroundCode}
          placeholder="# Write your Python code here, then press Run"
          ariaLabel="Python playground editor"
          playground
          canTrace
        />
      </div>
    </div>
  );
}
