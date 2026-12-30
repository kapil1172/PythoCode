import { useEffect, useState } from "react";
import { CheckCircle2, Lightbulb, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProgress } from "./progress-provider";
import type { CheckStep, PredictStep } from "@/data/lesson-types";

interface QuestionStepProps {
  lessonId: string;
  topic: string;
  step: PredictStep | CheckStep;
  onComplete(xpAwarded?: number): void;
}

export function QuestionStep({ lessonId, topic, step, onComplete }: QuestionStepProps) {
  const { recordQuestion } = useProgress();
  const [selected, setSelected] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [xpAwarded, setXpAwarded] = useState(0);

  useEffect(() => {
    setSelected("");
    setAttempts(0);
    setSubmitted(false);
    setCorrect(false);
    setFeedback("");
    setXpAwarded(0);
  }, [step.id]);

  const submit = () => {
    if (!selected) return;
    const isCorrect = selected === step.answerId;
    const nextAttempt = attempts + 1;
    const option = step.options.find((item) => item.id === selected);
    const awarded = recordQuestion({
      questionId: `${lessonId}:${step.id}`,
      lessonId,
      topic,
      topicId: lessonId,
      correct: isCorrect,
      attemptNumber: nextAttempt,
      usedHint: attempts > 0,
      selectedAnswer: option?.text ?? selected,
      correctAnswer: step.solution,
    });
    setAttempts(nextAttempt);
    setSubmitted(true);
    setCorrect(isCorrect);
    setFeedback(
      isCorrect
        ? step.explanation
        : (option?.feedback ?? "That answer is not correct. Read the explanation and try again."),
    );
    setXpAwarded(awarded);
    if (isCorrect) onComplete(awarded);
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="lesson-reading text-foreground">{step.prompt}</p>
        {step.type === "predict" && step.code ? (
          <pre className="output-scroll mt-4 overflow-auto rounded-md bg-secondary p-4 font-mono text-sm leading-6 text-foreground">
            <code>{step.code}</code>
          </pre>
        ) : null}
      </div>
      <div className="grid gap-2" role="radiogroup" aria-label={step.prompt}>
        {step.options.map((option) => {
          const isSelected = selected === option.id;
          const isAnswer = correct && option.id === step.answerId;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => {
                setSelected(option.id);
                setSubmitted(false);
              }}
              disabled={correct}
              className={`flex min-h-12 items-center gap-3 rounded-md border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${isSelected ? "border-primary bg-accent text-foreground" : "bg-card text-foreground hover:bg-secondary"} ${isAnswer ? "border-success" : ""}`}
            >
              <span
                className={`flex size-5 shrink-0 items-center justify-center rounded-full border text-xs ${isSelected ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"}`}
              >
                {isSelected ? "✓" : option.id.toUpperCase()}
              </span>
              <span className="whitespace-pre-wrap">{option.text}</span>
            </button>
          );
        })}
      </div>
      <Button onClick={submit} disabled={!selected || correct}>
        {correct ? "Answer correct" : submitted ? "Try again" : "Check answer"}
      </Button>
      {submitted ? (
        <div
          className={`border-l-2 pl-3 ${correct ? "border-success" : "border-destructive"}`}
          role="status"
          aria-live="polite"
        >
          <div
            className={`flex items-center gap-2 text-sm font-semibold ${correct ? "text-success" : "text-destructive"}`}
          >
            {correct ? (
              <CheckCircle2 className="size-4" aria-hidden="true" />
            ) : (
              <XCircle className="size-4" aria-hidden="true" />
            )}
            {correct ? "Correct" : "Not quite yet"}
            {correct && xpAwarded > 0 ? (
              <span className="font-normal text-muted-foreground">+{xpAwarded} XP</span>
            ) : null}
          </div>
          <p className="mt-2 text-sm leading-6 text-foreground">{feedback}</p>
          {!correct && attempts >= 1 ? (
            <div className="mt-3 flex gap-2 text-sm text-muted-foreground">
              <Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
              <span>
                <span className="font-medium text-foreground">Hint: </span>
                {step.hint}
              </span>
            </div>
          ) : null}
          {!correct && attempts >= 3 ? (
            <div className="mt-3 rounded-md bg-secondary p-3 text-sm leading-6">
              <span className="font-medium">Solution: </span>
              {step.solution}
              <p className="mt-1 text-muted-foreground">{step.explanation}</p>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
