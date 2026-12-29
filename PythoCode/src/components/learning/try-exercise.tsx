import { useState } from "react";
import { CheckCircle2, Lightbulb } from "lucide-react";
import { CodeRunner } from "@/components/python/code-runner";
import { useProgress } from "./progress-provider";
import type { TryStep } from "@/data/lesson-types";
import type { PythonRunError } from "@/lib/python/types";

interface TryExerciseProps {
  lessonId: string;
  topic: string;
  step: TryStep;
  onComplete(): void;
}

export function TryExercise({ lessonId, topic, step, onComplete }: TryExerciseProps) {
  const { recordQuestion } = useProgress();
  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [xpAwarded, setXpAwarded] = useState(0);

  const handleSuccess = () => {
    if (solved) return;
    const nextAttempt = attempts + 1;
    const awarded = recordQuestion({
      questionId: `${lessonId}:${step.id}`,
      lessonId,
      topic,
      correct: true,
      attemptNumber: nextAttempt,
      usedHint: attempts > 0,
    });
    setAttempts(nextAttempt);
    setSolved(true);
    setXpAwarded(awarded);
    onComplete();
  };

  const handleError = (error: PythonRunError) => {
    if (error.kind === "load" || error.kind === "worker") return;
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);
    if (nextAttempt >= 3) setShowSolution(true);
  };

  return (
    <div className="space-y-4">
      <p className="lesson-reading text-foreground">{step.prompt}</p>
      <CodeRunner initialCode={step.starterCode} testCode={step.tests} onTestSuccess={handleSuccess} onTestError={handleError} expectedOutput={step.expectedOutput} canTrace={false} />
      {solved ? <div className="flex items-start gap-2 border-l-2 border-success pl-3 text-sm" role="status"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" /><p><span className="font-semibold text-success">Exercise complete.</span> {step.explanation} {xpAwarded > 0 ? <span className="text-muted-foreground">+{xpAwarded} XP</span> : null}</p></div> : null}
      {!solved && attempts >= 1 ? <div className="flex gap-2 text-sm text-muted-foreground"><Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" /><p><span className="font-medium text-foreground">Hint: </span>{step.hint}</p></div> : null}
      {!solved && showSolution ? <div className="rounded-md bg-secondary p-4 text-sm leading-6"><p className="font-medium">Solution</p><pre className="output-scroll mt-2 overflow-auto font-mono text-xs"><code>{step.solution}</code></pre><p className="mt-2 text-muted-foreground">{step.explanation}</p></div> : null}
    </div>
  );
}
