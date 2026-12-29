import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { QuestionStep } from "@/components/learning/question-step";
import { useProgress } from "@/components/learning/progress-provider";
import { LESSONS } from "@/data/lessons";
import type { CheckStep, PredictStep } from "@/data/lesson-types";

export const Route = createFileRoute("/practice")({
  head: () => ({ meta: [{ title: "Practice · PythoCode" }] }),
  component: PracticePage,
});

const QUESTIONS = LESSONS.flatMap((lesson) =>
  lesson.steps
    .filter((step): step is PredictStep | CheckStep => step.type === "predict" || step.type === "check")
    .map((step) => ({ id: `${lesson.id}:${step.id}`, lesson, step })),
);

type Question = (typeof QUESTIONS)[number];

function PracticePage() {
  const { state } = useProgress();
  const [round, setRound] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState(false);

  const unlocked = QUESTIONS.filter((q) => state.completedLessons[q.lesson.id]);
  const lastResult = new Map(state.attempts.map((a) => [a.questionId, a.correct]));
  const missed = unlocked.filter((q) => lastResult.get(q.id) === false);

  const start = (pool: Question[]) => {
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    shuffled.sort((a, b) => Number(lastResult.get(a.id) ?? true) - Number(lastResult.get(b.id) ?? true));
    setRound(shuffled.slice(0, 5));
    setIndex(0);
    setSolved(false);
  };

  const current = round[index];

  if (current) {
    return (
      <div className="page-container max-w-2xl">
        <div className="flex items-center gap-4">
          <div className="meter flex-1"><div style={{ width: `${((index + Number(solved)) / round.length) * 100}%` }} /></div>
          <button type="button" className="text-sm font-bold text-muted-foreground" onClick={() => setRound([])}>Quit</button>
        </div>
        <div key={current.id} className="game-card mt-6 p-6">
          <h1 className="mb-4 text-2xl font-semibold">{current.step.title}</h1>
          <QuestionStep lessonId={current.lesson.id} topic={current.lesson.title} step={current.step} onComplete={() => setSolved(true)} />
        </div>
        {solved && (
          <button type="button" className="quest-cta mt-6" onClick={() => { setIndex(index + 1); setSolved(false); }}>
            {index + 1 === round.length ? "Finish round" : "Next question"}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="page-container max-w-3xl">
      {round.length > 0 && (
        <p className="game-card p-5 text-center" role="status"><span className="flame text-5xl" aria-hidden="true">🎉</span><span className="display mt-2 block text-2xl">Round complete!</span></p>
      )}
      <section className="quest-hero mt-4 p-8">
        <h1 className="text-4xl font-bold">Practice arena</h1>
        <p className="mt-2 font-bold">{unlocked.length ? `${unlocked.length} questions unlocked` : "Finish a lesson to unlock questions"}</p>
        {unlocked.length ? (
          <button type="button" className="quest-cta mt-6" onClick={() => start(unlocked)}>Start a round</button>
        ) : (
          <Link to="/learn" className="quest-cta mt-6">Go to lessons</Link>
        )}
      </section>
      {missed.length > 0 && (
        <button type="button" className="game-card lift mt-4 w-full p-5 text-left" onClick={() => start(missed)}>
          <span className="display block text-xl">🎯 Fix your mistakes</span>
          <span className="text-sm text-muted-foreground">{missed.length} to retry</span>
        </button>
      )}
    </div>
  );
}
