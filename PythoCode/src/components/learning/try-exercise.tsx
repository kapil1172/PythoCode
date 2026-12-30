import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Eye, Lightbulb, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CodeRunner } from "@/components/python/code-runner";
import { useProgress } from "./progress-provider";
import type { TryStep } from "@/data/lesson-types";
import type { PythonRunError } from "@/lib/python/types";

interface TryExerciseProps {
  lessonId: string;
  topic: string;
  step: TryStep;
  onComplete(xpAwarded?: number): void;
}

const DEFAULT_PLACEHOLDER = "# Write your Python code here\n# Press Run to check your answer";

export function TryExercise({ lessonId, topic, step, onComplete }: TryExerciseProps) {
  const { recordQuestion } = useProgress();
  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [xpAwarded, setXpAwarded] = useState(0);
  const codeRef = useRef(step.starterCode);

  useEffect(() => {
    setAttempts(0);
    setSolved(false);
    setShowSolution(false);
    setXpAwarded(0);
    codeRef.current = step.starterCode;
  }, [step.id, step.starterCode]);

  const handleSuccess = () => {
    if (solved) return;
    const nextAttempt = attempts + 1;
    const awarded = recordQuestion({
      questionId: `${lessonId}:${step.id}`,
      lessonId,
      topic,
      topicId: lessonId,
      correct: true,
      attemptNumber: nextAttempt,
      usedHint: attempts > 0,
      selectedAnswer: codeRef.current,
      correctAnswer: step.solution,
    });
    setAttempts(nextAttempt);
    setSolved(true);
    setXpAwarded(awarded);
    onComplete(awarded);
  };

  const handleError = (error: PythonRunError) => {
    if (error.kind === "load" || error.kind === "worker") return;
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);
    recordQuestion({
      questionId: `${lessonId}:${step.id}`,
      lessonId,
      topic,
      topicId: lessonId,
      correct: false,
      attemptNumber: nextAttempt,
      usedHint: attempts > 0,
      selectedAnswer: codeRef.current,
      correctAnswer: step.solution,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="lesson-reading text-foreground">{step.prompt}</p>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
          <PenLine className="size-3.5" aria-hidden="true" />
          Your turn
        </span>
      </div>
      {step.syntaxReference ? (
        <div className="rounded-md border bg-secondary/60 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Syntax reference
          </p>
          <pre className="output-scroll mt-2 overflow-auto font-mono text-xs leading-5 text-foreground">
            <code>{step.syntaxReference}</code>
          </pre>
        </div>
      ) : null}
      <CodeRunner
        initialCode={step.starterCode}
        resetKey={step.id}
        testCode={step.tests}
        onTestSuccess={handleSuccess}
        onTestError={handleError}
        onCodeChange={(next) => {
          codeRef.current = next;
        }}
        placeholder={step.placeholder ?? DEFAULT_PLACEHOLDER}
        ariaLabel="Your Python solution editor"
        canTrace={false}
        hideTrace
      />
      {step.expectedOutput && !solved ? (
        <p className="text-sm text-muted-foreground">
          Expected output:{" "}
          <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">
            {step.expectedOutput}
          </code>
        </p>
      ) : null}
      {solved ? (
        <div
          className="flex items-start gap-2 border-l-2 border-success pl-3 text-sm"
          role="status"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
          <p>
            <span className="font-semibold text-success">Exercise complete.</span>{" "}
            {step.explanation}{" "}
            {xpAwarded > 0 ? <span className="text-muted-foreground">+{xpAwarded} XP</span> : null}
          </p>
        </div>
      ) : null}
      {!solved && attempts >= 1 ? (
        <div className="flex gap-2 text-sm text-muted-foreground">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
          <p>
            <span className="font-medium text-foreground">Hint: </span>
            {step.hint}
          </p>
        </div>
      ) : null}
      {!solved && attempts >= 1 && !showSolution ? (
        <Button type="button" variant="outline" size="sm" onClick={() => setShowSolution(true)}>
          <Eye aria-hidden="true" />
          Show a solution
        </Button>
      ) : null}
      {!solved && showSolution ? (
        <div className="rounded-md bg-secondary p-4 text-sm leading-6">
          <p className="font-medium">One possible solution</p>
          <pre className="output-scroll mt-2 overflow-auto font-mono text-xs">
            <code>{step.solution}</code>
          </pre>
          <p className="mt-2 text-muted-foreground">{step.explanation}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Type your own version in the editor and run it to complete the exercise.
          </p>
        </div>
      ) : null}
    </div>
  );
}
