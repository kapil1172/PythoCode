import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuestionStep } from "./question-step";
import { TryExercise } from "./try-exercise";
import type { PracticeQuestion } from "@/lib/practice/question-bank";

interface PracticeSessionProps {
  questions: PracticeQuestion[];
  title: string;
  onExit(): void;
}

export function PracticeSession({ questions, title, onExit }: PracticeSessionProps) {
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [xp, setXp] = useState(0);
  const [finished, setFinished] = useState(false);
  const question = questions[index];

  if (finished || !question) {
    return (
      <div className="page-container max-w-2xl">
        <section className="game-card p-6 text-center sm:p-8" aria-live="polite">
          <p className="text-5xl" aria-hidden="true">
            🎉
          </p>
          <h1 className="mt-3 text-2xl font-semibold">Round complete</h1>
          <p className="mt-2 text-muted-foreground">
            You finished {questions.length} {questions.length === 1 ? "question" : "questions"} and
            earned {xp} XP. Anything you missed is saved for review.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button onClick={onExit}>
              Back to practice
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </section>
      </div>
    );
  }

  const isLast = index + 1 >= questions.length;

  const next = () => {
    if (isLast) setFinished(true);
    else {
      setIndex((current) => current + 1);
      setSolved(false);
    }
  };

  return (
    <div className="page-container max-w-3xl">
      <div className="flex flex-wrap items-center gap-4">
        <div
          className="meter flex-1"
          role="progressbar"
          aria-label="Round progress"
          aria-valuemin={1}
          aria-valuemax={questions.length}
          aria-valuenow={index + 1}
        >
          <div style={{ width: `${((index + Number(solved)) / questions.length) * 100}%` }} />
        </div>
        <span className="text-sm font-medium text-muted-foreground">
          {index + 1}/{questions.length}
        </span>
        <Button variant="ghost" size="sm" onClick={onExit}>
          Quit
        </Button>
      </div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-primary">{title}</p>
      <div className="game-card mt-2 p-5 sm:p-7">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-semibold sm:text-2xl">{question.step.title}</h1>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
              {question.kind === "code" ? "Coding exercise" : "Multiple choice"}
            </span>
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
              {question.topic}
            </span>
          </div>
        </div>
        <div className="mt-5">
          {question.kind === "choice" ? (
            <QuestionStep
              key={question.id}
              lessonId={question.lessonId}
              topic={question.topic}
              step={question.step}
              onComplete={(awarded = 0) => {
                setXp((value) => value + awarded);
                setSolved(true);
              }}
            />
          ) : (
            <TryExercise
              key={question.id}
              lessonId={question.lessonId}
              topic={question.topic}
              step={question.step}
              onComplete={(awarded = 0) => {
                setXp((value) => value + awarded);
                setSolved(true);
              }}
            />
          )}
        </div>
        {solved ? (
          <div className="mt-6 flex justify-end border-t pt-5">
            <Button onClick={next}>
              {isLast ? "See results" : "Next question"}
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        ) : null}
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Questions stay open until you solve them — retries are part of practice and still earn XP on
        a correct answer.
      </p>
    </div>
  );
}
