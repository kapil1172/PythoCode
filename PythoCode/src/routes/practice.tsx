import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpenCheck, Code2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PracticeSession } from "@/components/learning/practice-session";
import { useProgress } from "@/components/learning/progress-provider";
import {
  QUESTION_BANK,
  dueReviewQuestions,
  missedQuestions,
  prioritise,
  topicOptions,
  weakTopicQuestions,
  type PracticeQuestion,
} from "@/lib/practice/question-bank";
import { isLessonDone } from "@/lib/progress/rules";

export const Route = createFileRoute("/practice")({
  head: () => ({
    meta: [
      { title: "Practice · PythoCode" },
      {
        name: "description",
        content:
          "Practise Python with mixed multiple-choice and coding exercises, fix mistakes, and review weak topics.",
      },
    ],
  }),
  component: PracticePage,
});

interface ActiveRound {
  title: string;
  questions: PracticeQuestion[];
}

function PracticePage() {
  const { state, loaded } = useProgress();
  const [topicId, setTopicId] = useState("all");
  const [round, setRound] = useState<ActiveRound | undefined>();

  if (!loaded)
    return (
      <div className="page-container max-w-5xl">
        <p className="text-muted-foreground">Loading your practice…</p>
      </div>
    );
  const unlocked = QUESTION_BANK.filter((question) => isLessonDone(state, question.lessonId));
  const topics = topicOptions().filter((topic) =>
    unlocked.some((question) => question.topicId === topic.topicId),
  );
  const pool =
    topicId === "all" ? unlocked : unlocked.filter((question) => question.topicId === topicId);
  const missed = missedQuestions(state);
  const weak = weakTopicQuestions(state);
  const due = dueReviewQuestions(state);

  const startRound = (title: string, questions: PracticeQuestion[]) => {
    if (questions.length === 0) return;
    setRound({ title, questions: prioritise(questions, state) });
  };

  if (round) {
    return (
      <PracticeSession
        key={`${round.title}-${round.questions[0]?.id ?? "round"}`}
        questions={round.questions}
        title={round.title}
        onExit={() => setRound(undefined)}
      />
    );
  }

  return (
    <div className="page-container max-w-5xl">
      <section className="quest-hero p-6 sm:p-8">
        <h1 className="text-4xl font-bold">Practice arena</h1>
        <p className="mt-2 max-w-2xl font-bold">
          {unlocked.length > 0
            ? `${unlocked.length} questions unlocked from lessons you have completed. Rounds mix multiple-choice checks and real coding exercises.`
            : "Complete a lesson or pass a placement check to unlock practice questions."}
        </p>
        <div className="mt-6 flex flex-wrap items-end gap-3">
          <div className="w-full sm:w-64">
            <label htmlFor="practice-topic" className="mb-1 block text-xs font-bold">
              Topic
            </label>
            <select
              id="practice-topic"
              value={topicId}
              onChange={(event) => setTopicId(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-border bg-card px-3 pr-8 text-sm font-semibold text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring"
            >
              <option value="all">All topics ({unlocked.length})</option>
              {topics.map((topic) => (
                <option key={topic.topicId} value={topic.topicId}>
                  {topic.topic} (
                  {unlocked.filter((question) => question.topicId === topic.topicId).length})
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="quest-cta disabled:cursor-not-allowed disabled:opacity-60"
            disabled={pool.length === 0}
            onClick={() =>
              startRound(topicId === "all" ? "Mixed practice" : "Topic practice", pool.slice(0, 5))
            }
          >
            <Code2 aria-hidden="true" />
            Start a round ({Math.min(5, pool.length)} questions)
          </button>
          {unlocked.length === 0 ? (
            <Link to="/learn" className="quest-cta">
              Go to lessons
            </Link>
          ) : null}
        </div>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <section className="game-card lift flex flex-col p-5">
          <RotateCcw className="size-6 text-destructive" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold">Fix your mistakes</h2>
          <p className="mt-1 flex-1 text-sm text-muted-foreground">
            {missed.length > 0
              ? `${missed.length} missed ${missed.length === 1 ? "question is" : "questions are"} waiting for another try.`
              : "Questions you miss in lessons and practice appear here."}
          </p>
          <Button
            className="mt-4"
            variant="outline"
            disabled={missed.length === 0}
            onClick={() => startRound("Mistake review", missed.slice(0, 10))}
          >
            Retry missed questions
          </Button>
        </section>
        <section className="game-card lift flex flex-col p-5">
          <BookOpenCheck className="size-6 text-warning" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold">Weak topics</h2>
          <p className="mt-1 flex-1 text-sm text-muted-foreground">
            {weak.length > 0
              ? `${weak.length} questions come from topics that are not mastered yet.`
              : "Topics marked partial or weak in lessons or placement show up here."}
          </p>
          <Button
            className="mt-4"
            variant="outline"
            disabled={weak.length === 0}
            onClick={() => startRound("Weak topic practice", weak.slice(0, 8))}
          >
            Practise weak topics
          </Button>
        </section>
        <section className="game-card lift flex flex-col p-5">
          <span className="text-2xl" aria-hidden="true">
            🗓️
          </span>
          <h2 className="mt-1 text-lg font-semibold">Due for review</h2>
          <p className="mt-1 flex-1 text-sm text-muted-foreground">
            {due.length > 0
              ? `${due.length} ${due.length === 1 ? "question is" : "questions are"} due today based on your answers.`
              : "Questions move to review automatically using spaced repetition."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={due.length === 0}
              onClick={() => startRound("Due review", due.slice(0, 10))}
            >
              Start due review
            </Button>
            <Button variant="ghost" asChild>
              <Link to="/review">Review page</Link>
            </Button>
          </div>
        </section>
      </div>

      {topics.length > 0 ? (
        <section className="game-card mt-6 p-5">
          <h2 className="text-lg font-semibold">Topics you can practise</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {topics.map((topic) => {
              const mastery = state.mastery[topic.topicId];
              const label = mastery
                ? mastery.level === "mastered"
                  ? "mastered"
                  : mastery.level === "partial"
                    ? "almost there"
                    : "needs practice"
                : "in progress";
              return (
                <li key={topic.topicId}>
                  <button
                    type="button"
                    onClick={() => setTopicId(topic.topicId)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-secondary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${topicId === topic.topicId ? "border-primary bg-accent text-accent-foreground" : "bg-card"}`}
                  >
                    {topic.topic} · {topic.count} · {label}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
