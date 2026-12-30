import { useEffect, useState } from "react";
import { ArrowRight, Check, CheckCircle2, Lightbulb, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CodeRunner } from "@/components/python/code-runner";
import type { AssessmentQuestion } from "@/data/assessment";
import type { AssessmentAnswer } from "@/lib/progress/placement";
import type { PythonRunError } from "@/lib/python/types";

interface AssessmentSessionProps {
  questions: AssessmentQuestion[];
  heading: string;
  subheading?: string;
  onFinish(answers: AssessmentAnswer[]): void;
  onCancel?(): void;
  finishLabel?: string;
}

export function AssessmentSession({
  questions,
  heading,
  subheading,
  onFinish,
  onCancel,
  finishLabel = "See results",
}: AssessmentSessionProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<AssessmentAnswer[]>([]);
  const [selected, setSelected] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submittedCorrect, setSubmittedCorrect] = useState(false);
  const [codeAttempted, setCodeAttempted] = useState(false);
  const [codeSolved, setCodeSolved] = useState(false);
  const question = questions[index];

  useEffect(() => {
    setSelected("");
    setSubmitted(false);
    setSubmittedCorrect(false);
    setCodeAttempted(false);
    setCodeSolved(false);
  }, [question?.id]);

  if (!question) return null;

  const isLast = index + 1 >= questions.length;
  const isChoice = question.kind === "choice";

  const submitChoice = () => {
    if (!selected || submitted || question.kind !== "choice") return;
    const correct = selected === question.answerId;
    setSubmitted(true);
    setSubmittedCorrect(correct);
    setAnswers((previous) => [...previous, { question, correct }]);
  };

  const handleTestError = (error: PythonRunError) => {
    if (error.kind === "load" || error.kind === "worker") return;
    setCodeAttempted(true);
  };

  const advance = () => {
    let finalAnswers = answers;
    if (!isChoice && !submitted) {
      finalAnswers = [...answers, { question, correct: codeSolved }];
      setAnswers(finalAnswers);
      setSubmitted(true);
    }
    if (isLast) onFinish(finalAnswers);
    else setIndex((current) => current + 1);
  };

  const skip = () => {
    if (isLast) onFinish(answers);
    else setIndex((current) => current + 1);
  };

  const optionFeedback =
    question.kind === "choice"
      ? question.options.find((option) => option.id === selected)?.feedback
      : undefined;

  return (
    <section className="mx-auto w-full max-w-3xl" aria-label={heading}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{heading}</h1>
          {subheading ? <p className="mt-2 text-sm text-muted-foreground">{subheading}</p> : null}
        </div>
        {onCancel ? (
          <Button variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
      <div className="mt-6 flex items-center gap-3 text-xs text-muted-foreground">
        <span>
          Question {index + 1} of {questions.length}
        </span>
        <div
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary"
          role="progressbar"
          aria-label="Assessment progress"
          aria-valuemin={1}
          aria-valuemax={questions.length}
          aria-valuenow={index + 1}
        >
          <div
            className="h-full rounded-full bg-primary transition-[width]"
            style={{ width: `${((index + 1) / questions.length) * 100}%` }}
          />
        </div>
        {index > 0 || answers.length > 0 ? (
          <Button variant="ghost" size="sm" onClick={() => onFinish(answers)}>
            Finish now
          </Button>
        ) : null}
      </div>

      <div className="game-card mt-5 p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            {isChoice ? "Concept check" : "Coding task"}
          </span>
          {question.hint ? (
            <span className="text-xs text-muted-foreground">
              Answer honestly — you can still start from the beginning afterwards.
            </span>
          ) : null}
        </div>
        <p className="lesson-reading mt-4 whitespace-pre-wrap text-foreground">{question.prompt}</p>

        {question.kind === "choice" ? (
          <>
            <div className="mt-5 grid gap-2" role="radiogroup" aria-label={question.prompt}>
              {question.options.map((option) => {
                const isSelected = selected === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={submitted}
                    onClick={() => setSelected(option.id)}
                    className={`flex min-h-12 items-center gap-3 rounded-md border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${isSelected ? "border-primary bg-accent text-foreground" : "bg-card text-foreground hover:bg-secondary"} disabled:cursor-default ${submitted && option.id === question.answerId ? "border-success" : ""} ${submitted && isSelected && option.id !== question.answerId ? "border-destructive" : ""}`}
                  >
                    <span
                      className={`flex size-5 shrink-0 items-center justify-center rounded-full border text-xs ${isSelected ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"}`}
                    >
                      {isSelected ? (
                        <Check className="size-3" aria-hidden="true" />
                      ) : (
                        option.id.toUpperCase()
                      )}
                    </span>
                    <span className="whitespace-pre-wrap">{option.text}</span>
                  </button>
                );
              })}
            </div>
            {!submitted ? (
              <div className="mt-5">
                <Button onClick={submitChoice} disabled={!selected}>
                  Check answer
                </Button>
              </div>
            ) : (
              <div
                className={`mt-5 border-l-2 pl-3 ${submittedCorrect ? "border-success" : "border-destructive"}`}
                role="status"
              >
                <p
                  className={`flex items-center gap-2 text-sm font-semibold ${submittedCorrect ? "text-success" : "text-destructive"}`}
                >
                  {submittedCorrect ? (
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                  ) : (
                    <XCircle className="size-4" aria-hidden="true" />
                  )}
                  {submittedCorrect ? "Correct" : "Not quite"}
                </p>
                <p className="mt-2 text-sm leading-6 text-foreground">
                  {submittedCorrect
                    ? question.explanation
                    : (optionFeedback ?? "That is not the right answer.")}
                </p>
                {!submittedCorrect ? (
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    <span className="font-medium text-foreground">Explanation: </span>
                    {question.explanation}
                  </p>
                ) : null}
              </div>
            )}
          </>
        ) : (
          <>
            {question.syntaxReference ? (
              <div className="mt-4 rounded-md border bg-secondary/60 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Syntax reference
                </p>
                <pre className="output-scroll mt-2 overflow-auto font-mono text-xs leading-5 text-foreground">
                  <code>{question.syntaxReference}</code>
                </pre>
              </div>
            ) : null}
            <div className="mt-4">
              <CodeRunner
                key={question.id}
                initialCode={question.starterCode}
                resetKey={question.id}
                testCode={question.tests}
                onTestSuccess={() => {
                  setCodeAttempted(true);
                  setCodeSolved(true);
                }}
                onTestError={handleTestError}
                placeholder={question.placeholder ?? "# Write your Python code here"}
                ariaLabel="Assessment code editor"
                canTrace={false}
                hideTrace
              />
            </div>
            {codeSolved ? (
              <div
                className="mt-4 flex items-start gap-2 border-l-2 border-success pl-3 text-sm"
                role="status"
              >
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                <p>
                  <span className="font-semibold text-success">Checks passed.</span>{" "}
                  {question.explanation}
                </p>
              </div>
            ) : null}
            {codeAttempted && !codeSolved ? (
              <div className="mt-4 flex gap-2 text-sm text-muted-foreground">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
                <p>
                  <span className="font-medium text-foreground">Hint: </span>
                  {question.hint}
                </p>
              </div>
            ) : null}
          </>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-5">
          <div>
            {!isChoice && !codeSolved ? (
              <Button variant="ghost" size="sm" onClick={skip}>
                Skip this question
              </Button>
            ) : null}
          </div>
          {isChoice ? (
            submitted ? (
              <Button onClick={advance}>
                {isLast ? finishLabel : "Next question"}
                <ArrowRight aria-hidden="true" />
              </Button>
            ) : null
          ) : (
            <Button onClick={advance} disabled={!submitted && !codeAttempted}>
              {isLast ? finishLabel : "Next question"}
              <ArrowRight aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
