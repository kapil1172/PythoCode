import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  FlaskConical,
  RotateCcw,
  TriangleAlert,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { CodeRunner } from "@/components/python/code-runner";
import { QuestionStep } from "./question-step";
import { TryExercise } from "./try-exercise";
import { useProgress } from "./progress-provider";
import { AUTHORED_LESSONS, getLessonMeta } from "@/data/curriculum";
import { isLessonDone, prerequisitesMet } from "@/lib/progress/rules";
import type { Lesson, LessonStep } from "@/data/lesson-types";

export function LessonPlayer({ lesson }: { lesson: Lesson }) {
  const { state, loaded, setPosition, markStep, completeLesson, restartLesson } = useProgress();
  const [stepIndex, setStepIndex] = useState(0);
  const [completion, setCompletion] = useState<
    { xpAwarded: number; chapterXpAwarded: number } | undefined
  >();
  const restored = useRef(false);
  const step = lesson.steps[stepIndex] ?? lesson.steps[0]!;
  const completedSteps = state.lessonProgress[lesson.id]?.completedSteps ?? [];
  const requiredComplete =
    step.type === "predict" || step.type === "check" || step.type === "try" || step.type === "code"
      ? completedSteps.includes(step.id)
      : true;
  const meta = getLessonMeta(lesson.id);
  const missingPrerequisites =
    meta && !prerequisitesMet(state, lesson.id)
      ? meta.prerequisites
          .filter((id) => !isLessonDone(state, id))
          .map((id) => getLessonMeta(id))
          .filter((item) => item !== undefined)
      : [];
  const currentIndex = AUTHORED_LESSONS.findIndex((item) => item.id === lesson.id);
  const nextLesson =
    AUTHORED_LESSONS.slice(currentIndex + 1).find((item) => !isLessonDone(state, item.id)) ??
    AUTHORED_LESSONS.find((item) => !isLessonDone(state, item.id)) ??
    (currentIndex >= 0 ? AUTHORED_LESSONS[currentIndex + 1] : undefined);

  useEffect(() => {
    if (!loaded) return;
    const saved = state.lessonProgress[lesson.id]?.stepIndex ?? 0;
    setStepIndex(Math.min(Math.max(saved, 0), lesson.steps.length - 1));
    restored.current = true;
  }, [loaded, lesson.id, lesson.steps.length]);

  useEffect(() => {
    if (loaded && restored.current) setPosition(lesson.id, stepIndex);
  }, [loaded, lesson.id, setPosition, stepIndex]);

  const goNext = () => {
    if (!requiredComplete) return;
    if (stepIndex >= lesson.steps.length - 1) {
      const result = completeLesson(lesson.id);
      setCompletion(result);
      return;
    }
    markStep(lesson.id, step.id);
    setStepIndex((current) => current + 1);
  };

  const goBack = () => setStepIndex((current) => Math.max(0, current - 1));

  const stepTypeLabel = (type: LessonStep["type"]) => {
    if (type === "code") return "Demonstration";
    if (type === "try") return "Coding exercise";
    if (type === "predict" || type === "check") return "Question";
    if (type === "recap") return "Recap";
    return "Explanation";
  };

  const renderStep = (current: LessonStep) => {
    if (current.type === "explain") {
      return (
        <div className="lesson-reading space-y-5 text-muted-foreground">
          {current.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      );
    }
    if (current.type === "code") {
      // Typed examples are checked against their expected output; intentional-error demos
      // complete on a real Python error instead.
      const testCode = current.expectedError
        ? "pass"
        : `assert __captured_output.strip() == ${JSON.stringify(current.expectedOutput)}, ${JSON.stringify(
            `Expected output: ${current.expectedOutput}`,
          )}`;
      return (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
              <FlaskConical className="size-3.5" aria-hidden="true" />
              Demonstration · type the example
            </span>
            <span className="text-xs text-muted-foreground">
              Type the example and run it to continue — nothing here is graded.
            </span>
          </div>
          <p className="lesson-reading text-muted-foreground">{current.introduction}</p>
          <div className="rounded-md border bg-secondary/60 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Example code to type
            </p>
            <pre className="output-scroll mt-2 overflow-auto font-mono text-xs leading-5 text-foreground">
              <code>{current.code}</code>
            </pre>
          </div>
          <CodeRunner
            initialCode=""
            resetKey={current.id}
            testCode={testCode}
            onTestSuccess={() => markStep(lesson.id, current.id)}
            onTestError={(error) => {
              if (
                current.expectedError &&
                error.kind !== "load" &&
                error.kind !== "worker" &&
                error.kind !== "timeout"
              ) {
                markStep(lesson.id, current.id);
              }
            }}
            expectedOutput={current.expectedOutput}
            canTrace={current.canTrace}
            placeholder="# Type the example code here, then press Run"
            ariaLabel="Type the demonstration example"
          />
          <details className="border-l-2 border-muted-blue pl-4">
            <summary className="cursor-pointer text-sm font-semibold">Code explanation</summary>
            <ol className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
              {current.explanation.map((line, index) => (
                <li key={line} className="flex gap-3">
                  <span className="font-mono text-xs text-primary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
          </details>
        </div>
      );
    }
    if (current.type === "predict" || current.type === "check") {
      return (
        <QuestionStep
          lessonId={lesson.id}
          topic={lesson.title}
          step={current}
          onComplete={() => markStep(lesson.id, current.id)}
        />
      );
    }
    if (current.type === "try") {
      return (
        <TryExercise
          lessonId={lesson.id}
          topic={lesson.title}
          step={current}
          onComplete={() => markStep(lesson.id, current.id)}
        />
      );
    }
    return (
      <ul className="lesson-reading space-y-3 text-muted-foreground">
        {current.points.map((point) => (
          <li key={point} className="flex gap-3">
            <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden="true" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
    );
  };

  if (!loaded)
    return (
      <div className="page-container">
        <p className="text-muted-foreground">Loading your lesson…</p>
      </div>
    );

  const lessonCompleted = Boolean(state.completedLessons[lesson.id]);

  return (
    <div className="page-container max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/learn"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to curriculum
        </Link>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock3 className="size-3.5" aria-hidden="true" />
          {lesson.estimatedMinutes} min lesson
        </span>
      </div>
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div className="min-w-0">
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{lesson.title}</h1>
            {lessonCompleted ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success">
                <Check className="size-3.5" aria-hidden="true" />
                Completed
              </span>
            ) : null}
          </div>
          {missingPrerequisites.length > 0 && !completion ? (
            <div
              className="mt-4 flex items-start gap-2 rounded-lg border border-warning/50 bg-warning/10 p-3 text-sm"
              role="note"
            >
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
              <p>
                This lesson builds on{" "}
                {missingPrerequisites.map((item, index) => (
                  <span key={item.id}>
                    {index > 0 ? ", " : ""}
                    <Link
                      className="font-medium text-primary underline underline-offset-2"
                      to="/learn/$lessonId"
                      params={{ lessonId: item.id }}
                    >
                      {item.title}
                    </Link>
                  </span>
                ))}
                . Review it if anything feels unfamiliar.
              </p>
            </div>
          ) : null}
          <div className="mt-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span>
              Step {stepIndex + 1} of {lesson.steps.length}
            </span>
            <div
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary"
              role="progressbar"
              aria-label="Lesson progress"
              aria-valuemin={1}
              aria-valuemax={lesson.steps.length}
              aria-valuenow={stepIndex + 1}
            >
              <div
                className="h-full rounded-full bg-primary transition-[width]"
                style={{ width: `${((stepIndex + 1) / lesson.steps.length) * 100}%` }}
              />
            </div>
          </div>
          {completion ? (
            <section
              className="mt-10 rounded-lg border border-success bg-card p-6"
              aria-live="polite"
            >
              <CheckCircle2 className="size-8 text-success" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-semibold">Lesson complete</h2>
              <p className="mt-2 text-muted-foreground">
                You finished {lesson.title}.{" "}
                {completion.xpAwarded > 0
                  ? `You earned ${completion.xpAwarded} XP.`
                  : "This lesson was already completed, so no additional XP was awarded."}
              </p>
              {completion.chapterXpAwarded > 0 ? (
                <p className="mt-2 font-medium text-success">
                  Level complete: +{completion.chapterXpAwarded} chapter XP.
                </p>
              ) : null}
              <div className="mt-6 flex flex-wrap gap-3">
                {nextLesson ? (
                  <Button asChild>
                    <Link to="/learn/$lessonId" params={{ lessonId: nextLesson.id }}>
                      Next lesson
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                ) : (
                  <Button asChild>
                    <Link to="/learn">
                      Review curriculum
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                )}
                <Button variant="outline" asChild>
                  <Link to="/">Back home</Link>
                </Button>
              </div>
            </section>
          ) : (
            <section
              className="mt-8 rounded-lg border bg-card p-5 sm:p-7"
              aria-labelledby="step-title"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                {stepTypeLabel(step.type)}
              </p>
              <h2 id="step-title" className="mt-1 text-xl font-semibold">
                {step.title}
              </h2>
              <div className="mt-6" key={step.id}>
                {renderStep(step)}
              </div>
              <div className="mt-8 flex items-center justify-between gap-3 border-t pt-5">
                <Button variant="outline" onClick={goBack} disabled={stepIndex === 0}>
                  <ArrowLeft aria-hidden="true" />
                  Back
                </Button>
                <Button onClick={goNext} disabled={!requiredComplete}>
                  {stepIndex === lesson.steps.length - 1 ? "Complete lesson" : "Continue"}
                  <ArrowRight aria-hidden="true" />
                </Button>
              </div>
              {!requiredComplete ? (
                <p className="mt-3 text-right text-xs text-muted-foreground">
                  Type and run the example, answer correctly, or pass the exercise to continue.
                </p>
              ) : null}
            </section>
          )}
        </div>
        <aside className="hidden lg:block">
          <div className="rounded-lg border bg-secondary p-4 lg:sticky lg:top-8">
            <h2 className="text-sm font-semibold">Lesson steps</h2>
            <ol className="mt-4 space-y-1">
              {lesson.steps.map((item, index) => {
                const available = index <= stepIndex || completedSteps.includes(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      disabled={!available || Boolean(completion)}
                      onClick={() => setStepIndex(index)}
                      aria-current={index === stepIndex ? "step" : undefined}
                      className={`flex w-full items-start gap-2 rounded-md px-2 py-2 text-left text-xs leading-5 transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${index === stepIndex ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent"} disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center">
                        {completedSteps.includes(item.id) ? (
                          <Check className="size-3.5 text-success" aria-hidden="true" />
                        ) : (
                          <span>{index + 1}</span>
                        )}
                      </span>
                      <span>{item.title}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            {!completion && stepIndex > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-3 w-full justify-start text-muted-foreground"
                onClick={() => {
                  restartLesson(lesson.id);
                  setStepIndex(0);
                }}
              >
                <RotateCcw aria-hidden="true" />
                Start lesson over
              </Button>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
