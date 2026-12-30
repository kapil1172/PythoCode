import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarClock, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PracticeSession } from "@/components/learning/practice-session";
import { useProgress } from "@/components/learning/progress-provider";
import {
  getQuestion,
  dueReviewQuestions,
  latestResults,
  type PracticeQuestion,
} from "@/lib/practice/question-bank";
import { daysBetween, localDateKey } from "@/lib/progress/rules";
import type { QuestionAttempt } from "@/lib/progress/types";

export const Route = createFileRoute("/review")({
  head: () => ({
    meta: [
      { title: "Review · PythoCode" },
      {
        name: "description",
        content: "Review questions scheduled by spaced repetition and learn from your mistakes.",
      },
    ],
  }),
  component: ReviewPage,
});

interface ActiveRound {
  title: string;
  questions: PracticeQuestion[];
}

interface MistakeEntry {
  attempt: QuestionAttempt;
  question: PracticeQuestion;
  solvedLater: boolean;
}

function ReviewPage() {
  const { state, loaded } = useProgress();
  const [round, setRound] = useState<ActiveRound | undefined>();
  const today = localDateKey();

  if (!loaded)
    return (
      <div className="page-container max-w-3xl">
        <p className="text-muted-foreground">Loading your review…</p>
      </div>
    );

  const due = dueReviewQuestions(state, today);
  const scheduled = Object.values(state.reviewItems)
    .map((item) => ({ item, question: getQuestion(item.questionId) }))
    .sort((a, b) => a.item.dueDate.localeCompare(b.item.dueDate));
  const latest = latestResults(state);
  const missedAttempts = [...state.attempts]
    .filter((attempt) => !attempt.correct)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  const mistakes: MistakeEntry[] = [];
  for (const attempt of missedAttempts) {
    const question = getQuestion(attempt.questionId);
    if (!question) continue;
    mistakes.push({ attempt, question, solvedLater: latest.get(attempt.questionId) === true });
  }
  const uniqueMistakes = new Map<string, MistakeEntry>();
  for (const mistake of mistakes)
    if (!uniqueMistakes.has(mistake.question.id)) uniqueMistakes.set(mistake.question.id, mistake);
  const openMistakeQuestions = [...uniqueMistakes.values()]
    .filter((entry) => !entry.solvedLater)
    .map((entry) => entry.question);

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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold">Review</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Questions return on a spaced schedule based on your answers. Mistakes stay listed here
            so you can learn from them.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/practice">Practice arena</Link>
        </Button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="game-card p-5">
          <CalendarClock className="size-6 text-primary" aria-hidden="true" />
          <p className="display mt-2 text-3xl">{due.length}</p>
          <p className="text-sm text-muted-foreground">due now</p>
        </div>
        <div className="game-card p-5">
          <RotateCcw className="size-6 text-warning" aria-hidden="true" />
          <p className="display mt-2 text-3xl">{scheduled.length}</p>
          <p className="text-sm text-muted-foreground">questions scheduled</p>
        </div>
        <div className="game-card p-5">
          <XCircle className="size-6 text-destructive" aria-hidden="true" />
          <p className="display mt-2 text-3xl">{openMistakeQuestions.length}</p>
          <p className="text-sm text-muted-foreground">open mistakes to retry</p>
        </div>
      </div>

      <section className="game-card mt-6 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Due for review</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {due.length > 0
                ? "These are ready today. Answering them moves the next review further out."
                : "Nothing is due right now. Answer questions in lessons or practice to build your schedule."}
            </p>
          </div>
          <Button
            disabled={due.length === 0}
            onClick={() => setRound({ title: "Due review", questions: due.slice(0, 10) })}
          >
            Review {Math.min(10, due.length)} due
          </Button>
        </div>
        {scheduled.length > 0 ? (
          <ul className="mt-4 space-y-2">
            {scheduled.slice(0, 20).map(({ item, question }) => {
              const delta = daysBetween(today, item.dueDate);
              const dueLabel =
                delta <= 0 ? "Due now" : delta === 1 ? "Due tomorrow" : `Due in ${delta} days`;
              return (
                <li
                  key={item.questionId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-background/60 px-3 py-2 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{question?.topic ?? item.topic}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {question ? (question.kind === "code" ? "Coding exercise: " : "Check: ") : ""}
                      {question?.step.prompt.split("\n")[0] ?? item.questionId}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-xs font-semibold ${delta <= 0 ? "text-primary" : "text-muted-foreground"}`}
                  >
                    {dueLabel} · every {item.intervalDays}d
                    {item.lapses > 0
                      ? ` · ${item.lapses} lapse${item.lapses === 1 ? "" : "s"}`
                      : ""}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : null}
        {scheduled.length > 20 ? (
          <p className="mt-2 text-xs text-muted-foreground">
            Showing the next 20 of {scheduled.length} scheduled questions.
          </p>
        ) : null}
      </section>

      <section className="game-card mt-6 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Mistake log</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Every incorrect attempt, with what you chose and why the right answer works.
            </p>
          </div>
          <Button
            variant="outline"
            disabled={openMistakeQuestions.length === 0}
            onClick={() =>
              setRound({ title: "Mistake retry", questions: openMistakeQuestions.slice(0, 10) })
            }
          >
            Retry open mistakes
          </Button>
        </div>
        {mistakes.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            No mistakes recorded yet. If you miss a question in a lesson, practice, or test-out, it
            will appear here with its explanation.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {mistakes.slice(0, 40).map(({ attempt, question, solvedLater }) => (
              <li key={attempt.id} className="rounded-lg border bg-background/60 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {question.topic} · Attempt {attempt.attemptNumber} ·{" "}
                      {new Date(attempt.timestamp).toLocaleDateString()}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm font-medium">
                      {question.step.prompt}
                    </p>
                  </div>
                  {solvedLater ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success">
                      <CheckCircle2 className="size-3.5" aria-hidden="true" />
                      Solved later
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive">
                      <XCircle className="size-3.5" aria-hidden="true" />
                      Still open
                    </span>
                  )}
                </div>
                <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <div className="rounded-md bg-secondary p-3">
                    <p className="text-xs font-semibold text-muted-foreground">Your answer</p>
                    <pre className="output-scroll mt-1 max-h-28 overflow-auto whitespace-pre-wrap font-mono text-xs">
                      {attempt.selectedAnswer ??
                        (attempt.usedHint
                          ? "Answered after a hint or retry"
                          : "No answer recorded")}
                    </pre>
                  </div>
                  <div className="rounded-md bg-secondary p-3">
                    <p className="text-xs font-semibold text-muted-foreground">Correct answer</p>
                    <pre className="output-scroll mt-1 max-h-28 overflow-auto whitespace-pre-wrap font-mono text-xs">
                      {attempt.correctAnswer ?? question.step.solution}
                    </pre>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  <span className="font-medium text-foreground">Why: </span>
                  {question.step.explanation}
                </p>
                {!solvedLater ? (
                  <Button
                    className="mt-3"
                    size="sm"
                    variant="outline"
                    onClick={() => setRound({ title: "Mistake retry", questions: [question] })}
                  >
                    Try this question
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {mistakes.length > 40 ? (
          <p className="mt-2 text-xs text-muted-foreground">
            Showing the 40 most recent incorrect attempts.
          </p>
        ) : null}
      </section>
    </div>
  );
}
