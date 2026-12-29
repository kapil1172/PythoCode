import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock3 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { CodeRunner } from "@/components/python/code-runner";
import { QuestionStep } from "./question-step";
import { TryExercise } from "./try-exercise";
import { useProgress } from "./progress-provider";
import { getNextAuthoredLesson } from "@/data/curriculum";
import type { Lesson, LessonStep } from "@/data/lesson-types";

export function LessonPlayer({ lesson }: { lesson: Lesson }) {
  const { state, loaded, setPosition, markStep, completeLesson } = useProgress();
  const [stepIndex, setStepIndex] = useState(0);
  const [completion, setCompletion] = useState<{ xpAwarded: number; chapterXpAwarded: number } | undefined>();
  const restored = useRef(false);
  const step = lesson.steps[stepIndex] ?? lesson.steps[0]!;
  const completedSteps = state.lessonProgress[lesson.id]?.completedSteps ?? [];
  const requiredComplete = step.type === "predict" || step.type === "check" || step.type === "try" ? completedSteps.includes(step.id) : true;
  const nextLesson = getNextAuthoredLesson(lesson.id);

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

  const renderStep = (current: LessonStep) => {
    if (current.type === "explain") {
      return <div className="lesson-reading space-y-5 text-muted-foreground">{current.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>;
    }
    if (current.type === "code") {
      return (
        <div className="space-y-5">
          <p className="lesson-reading text-muted-foreground">{current.introduction}</p>
          <CodeRunner initialCode={current.code} expectedOutput={current.expectedOutput} canTrace={current.canTrace} />
          <details className="border-l-2 border-muted-blue pl-4">
            <summary className="cursor-pointer text-sm font-semibold">Code explanation</summary>
            <ol className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
              {current.explanation.map((line, index) => <li key={line} className="flex gap-3"><span className="font-mono text-xs text-primary">{String(index + 1).padStart(2, "0")}</span><span>{line}</span></li>)}
            </ol>
          </details>
        </div>
      );
    }
    if (current.type === "predict" || current.type === "check") {
      return <QuestionStep lessonId={lesson.id} topic={lesson.title} step={current} onComplete={() => markStep(lesson.id, current.id)} />;
    }
    if (current.type === "try") {
      return <TryExercise lessonId={lesson.id} topic={lesson.title} step={current} onComplete={() => markStep(lesson.id, current.id)} />;
    }
    return <ul className="lesson-reading space-y-3 text-muted-foreground">{current.points.map((point) => <li key={point} className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-success" aria-hidden="true" /><span>{point}</span></li>)}</ul>;
  };

  if (!loaded) return <div className="page-container"><p className="text-muted-foreground">Loading your lesson…</p></div>;

  return (
    <div className="page-container max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/learn" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden="true" />Back to curriculum</Link>
        <span className="flex items-center gap-2 text-xs text-muted-foreground"><Clock3 className="size-3.5" aria-hidden="true" />{lesson.estimatedMinutes} min lesson</span>
      </div>
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div className="min-w-0">
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{lesson.title}</h1>
          <div className="mt-6 flex items-center gap-3 text-xs text-muted-foreground"><span>Step {stepIndex + 1} of {lesson.steps.length}</span><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${((stepIndex + 1) / lesson.steps.length) * 100}%` }} /></div></div>
          {completion ? (
            <section className="mt-10 rounded-lg border border-success bg-card p-6" aria-live="polite">
              <CheckCircle2 className="size-8 text-success" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-semibold">Lesson complete</h2>
              <p className="mt-2 text-muted-foreground">You finished {lesson.title}. {completion.xpAwarded > 0 ? `You earned ${completion.xpAwarded} XP.` : "This lesson was already completed, so no additional XP was awarded."}</p>
              {completion.chapterXpAwarded > 0 ? <p className="mt-2 font-medium text-success">Level 1 complete: +{completion.chapterXpAwarded} chapter XP.</p> : null}
              <div className="mt-6 flex flex-wrap gap-3">
                {nextLesson ? <Button asChild><Link to="/learn/$lessonId" params={{ lessonId: nextLesson.id }}>Next lesson<ArrowRight aria-hidden="true" /></Link></Button> : <Button asChild><Link to="/learn">Review curriculum<ArrowRight aria-hidden="true" /></Link></Button>}
                <Button variant="outline" asChild><Link to="/">Back home</Link></Button>
              </div>
            </section>
          ) : (
            <section className="mt-8 rounded-lg border bg-card p-5 sm:p-7" aria-labelledby="step-title">
              <h2 id="step-title" className="mt-3 text-xl font-semibold">{step.title}</h2>
              <div className="mt-6">{renderStep(step)}</div>
              <div className="mt-8 flex items-center justify-between gap-3 border-t pt-5">
                <Button variant="outline" onClick={goBack} disabled={stepIndex === 0}><ArrowLeft aria-hidden="true" />Back</Button>
                <Button onClick={goNext} disabled={!requiredComplete}>{stepIndex === lesson.steps.length - 1 ? "Complete lesson" : "Continue"}<ArrowRight aria-hidden="true" /></Button>
              </div>
              {!requiredComplete ? <p className="mt-3 text-right text-xs text-muted-foreground">Answer correctly or pass the exercise to continue.</p> : null}
            </section>
          )}
        </div>
        <aside className="hidden lg:block">
          <div className="rounded-lg border bg-secondary p-4 lg:sticky lg:top-8">
            <h2 className="text-sm font-semibold">Lesson steps</h2>
            <ol className="mt-4 space-y-1">
              {lesson.steps.map((item, index) => {
                const available = index <= stepIndex || completedSteps.includes(item.id);
                return <li key={item.id}><button type="button" disabled={!available || Boolean(completion)} onClick={() => setStepIndex(index)} aria-current={index === stepIndex ? "step" : undefined} className={`flex w-full items-start gap-2 rounded-md px-2 py-2 text-left text-xs leading-5 transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${index === stepIndex ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent"} disabled:cursor-not-allowed disabled:opacity-50`}><span className="mt-0.5 flex size-4 shrink-0 items-center justify-center">{completedSteps.includes(item.id) ? <Check className="size-3.5 text-success" aria-hidden="true" /> : <span>{index + 1}</span>}</span><span>{item.title}</span></button></li>;
              })}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
