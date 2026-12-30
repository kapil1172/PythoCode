import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AssessmentSession } from "@/components/learning/assessment-session";
import { useProgress } from "@/components/learning/progress-provider";
import { placementQuestions, questionsForLesson } from "@/data/assessment";
import { AUTHORED_LESSONS, getLessonMeta } from "@/data/curriculum";
import {
  summarizePlacement,
  summarizeTopicTestOut,
  type AssessmentAnswer,
  type PlacementSummary,
} from "@/lib/progress/placement";
import type { AssessmentEntry } from "@/lib/progress/rules";

export const Route = createFileRoute("/placement")({
  validateSearch: (search: Record<string, unknown>): { topic?: string } => {
    const topic = search["topic"];
    return typeof topic === "string" && topic.length > 0 ? { topic } : {};
  },
  head: () => ({
    meta: [
      { title: "Placement test · PythoCode" },
      {
        name: "description",
        content: "Check what you already know and start at the right Python lesson.",
      },
    ],
  }),
  component: PlacementPage,
});

type Stage = "intro" | "running" | "done";

interface TopicSummary extends AssessmentEntry {
  title: string;
}

interface SavedResult {
  mode: "placement" | "test-out";
  entries: TopicSummary[];
  recommendedLessonId?: string;
  passed?: boolean;
}

function PlacementPage() {
  const { state, loaded, applyAssessment } = useProgress();
  const navigate = useNavigate();
  const { topic } = Route.useSearch();
  const meta = topic ? getLessonMeta(topic) : undefined;
  const testQuestions = topic ? questionsForLesson(topic) : [];
  const mode: "placement" | "test-out" =
    topic && meta?.authored && testQuestions.length > 0 ? "test-out" : "placement";
  const [stage, setStage] = useState<Stage>("intro");
  const [result, setResult] = useState<SavedResult | undefined>();
  const [attemptKey, setAttemptKey] = useState(0);

  useEffect(() => {
    setStage("intro");
    setResult(undefined);
  }, [topic]);

  if (!loaded)
    return (
      <div className="page-container max-w-3xl">
        <p className="text-muted-foreground">Loading your progress…</p>
      </div>
    );

  const titleOf = (lessonId: string) => getLessonMeta(lessonId)?.title ?? lessonId;

  const finishPlacement = (answers: AssessmentAnswer[]) => {
    if (answers.length === 0) {
      setStage("intro");
      return;
    }
    const summary: PlacementSummary = summarizePlacement(answers);
    applyAssessment(summary.entries, "placement", summary.placement);
    setResult({
      mode: "placement",
      entries: summary.entries.map((entry) => ({ ...entry, title: titleOf(entry.topicId) })),
      recommendedLessonId: summary.placement.recommendedLessonId,
    });
    setStage("done");
  };

  const finishTestOut = (answers: AssessmentAnswer[]) => {
    if (!topic || answers.length === 0) {
      setStage("intro");
      return;
    }
    const entry = summarizeTopicTestOut(topic, answers);
    applyAssessment([entry], "test-out");
    setResult({
      mode: "test-out",
      entries: [{ ...entry, title: titleOf(topic) }],
      passed: entry.level === "mastered",
    });
    setStage("done");
  };

  if (stage === "running") {
    if (mode === "test-out" && topic) {
      return (
        <div className="page-container max-w-4xl">
          <AssessmentSession
            key={`test-out-${topic}-${attemptKey}`}
            questions={testQuestions}
            heading={`Test out of: ${titleOf(topic)}`}
            subheading="Answer every question correctly to show you already know this topic."
            onFinish={finishTestOut}
            onCancel={() => setStage("intro")}
            finishLabel="Finish test-out"
          />
        </div>
      );
    }
    return (
      <div className="page-container max-w-4xl">
        <AssessmentSession
          key={`placement-${attemptKey}`}
          questions={placementQuestions()}
          heading="Placement test"
          subheading="Questions cover Level 1 and Level 2. Answer what you know; you can finish early at any time."
          onFinish={finishPlacement}
          onCancel={() => setStage("intro")}
          finishLabel="See my starting point"
        />
      </div>
    );
  }

  if (stage === "done" && result) {
    if (result.mode === "test-out") {
      const entry = result.entries[0];
      const lessonId = entry?.topicId ?? topic ?? AUTHORED_LESSONS[0]!.id;
      return (
        <div className="page-container max-w-3xl">
          <section className={`game-card p-6 sm:p-8 ${result.passed ? "border-success" : ""}`}>
            <div className="flex items-center gap-3">
              {result.passed ? (
                <CheckCircle2 className="size-8 shrink-0 text-success" aria-hidden="true" />
              ) : (
                <XCircle className="size-8 shrink-0 text-warning" aria-hidden="true" />
              )}
              <div>
                <h1 className="text-2xl font-semibold">
                  {result.passed ? "Topic mastered" : "Not mastered yet"}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  {entry?.title ?? titleOf(lessonId)}
                </p>
              </div>
            </div>
            <p className="mt-5 text-muted-foreground">
              {result.passed
                ? "You answered every check correctly, so this lesson now counts as complete and you can move on. You can still open it any time to review."
                : `You answered ${entry?.correct ?? 0} of ${entry?.total ?? 0} checks correctly. Work through the lesson to close the gaps — that is a normal part of learning.`}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {result.passed ? (
                <Button asChild>
                  <Link to="/learn">
                    Back to curriculum
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              ) : (
                <Button asChild>
                  <Link to="/learn/$lessonId" params={{ lessonId }}>
                    Start this lesson
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => {
                  setResult(undefined);
                  setAttemptKey((key) => key + 1);
                  setStage("running");
                }}
              >
                <RotateCcw aria-hidden="true" />
                Retake
              </Button>
              <Button variant="ghost" asChild>
                <Link to="/learn">All lessons</Link>
              </Button>
            </div>
          </section>
        </div>
      );
    }
    const recommendedId = result.recommendedLessonId ?? AUTHORED_LESSONS[0]!.id;
    const recommended = getLessonMeta(recommendedId);
    return (
      <div className="page-container max-w-3xl">
        <section className="game-card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <ClipboardCheck className="size-8 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <h1 className="text-2xl font-semibold">Your starting point</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Based on {result.entries.reduce((total, entry) => total + entry.total, 0)} answers
              </p>
            </div>
          </div>
          <p className="mt-5 text-muted-foreground">
            Start with{" "}
            <span className="font-semibold text-foreground">
              {recommended?.title ?? recommendedId}
            </span>
            . Topics you already passed are marked mastered and count as complete; weak topics stay
            open for practice.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/learn/$lessonId" params={{ lessonId: recommendedId }}>
                Start at {recommended?.title ?? "recommended lesson"}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setResult(undefined);
                setAttemptKey((key) => key + 1);
                setStage("running");
              }}
            >
              <RotateCcw aria-hidden="true" />
              Retake test
            </Button>
            <Button variant="ghost" asChild>
              <Link to="/learn">Back to curriculum</Link>
            </Button>
          </div>
          <h2 className="mt-8 text-lg font-semibold">Topic results</h2>
          <ul className="mt-3 space-y-2">
            {result.entries.map((entry) => (
              <li
                key={entry.topicId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-background/60 px-3 py-2 text-sm"
              >
                <span>{entry.title}</span>
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${entry.level === "mastered" ? "text-success" : entry.level === "partial" ? "text-warning" : "text-destructive"}`}
                >
                  {entry.level === "mastered" ? (
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  ) : (
                    <XCircle className="size-3.5" aria-hidden="true" />
                  )}
                  {entry.correct}/{entry.total} ·{" "}
                  {entry.level === "mastered"
                    ? "mastered"
                    : entry.level === "partial"
                      ? "almost there"
                      : "needs practice"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  return (
    <div className="page-container max-w-3xl">
      <Link
        to="/learn"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to curriculum
      </Link>
      <section className="quest-hero mt-6 p-6 sm:p-8">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {mode === "test-out" && topic ? `Test out of ${titleOf(topic)}` : "Placement test"}
        </h1>
        <p className="mt-3 max-w-xl font-bold">
          {mode === "test-out"
            ? "Answer every check correctly and this lesson is marked mastered, so you can skip straight ahead. If you miss one, the lesson is the best place to start."
            : "Already know some Python? Take a short mixed test of concept questions and coding tasks. You can finish at any time, and you will get a recommended starting lesson."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            className="quest-cta"
            onClick={() => {
              setResult(undefined);
              setAttemptKey((key) => key + 1);
              setStage("running");
            }}
          >
            {mode === "test-out" ? "Start test-out" : "Start placement test"}
            <ArrowRight aria-hidden="true" />
          </button>
          <Button variant="secondary" size="lg" asChild>
            <Link to="/learn">Start from the beginning</Link>
          </Button>
        </div>
      </section>
      <section className="game-card mt-6 p-5 text-sm text-muted-foreground">
        <p>
          <span className="font-semibold text-foreground">What happens after:</span>{" "}
          {mode === "test-out"
            ? "Your result updates topic mastery immediately. Nothing is skipped unless you pass every check."
            : `You will see your strongest and weakest topics. A topic counts as mastered only when you answer its check correctly, and you can retake the test whenever you like.${state.placement ? " You took a placement test before — retaking it replaces the recommendation." : ""}`}
        </p>
        <p className="mt-2">Lessons unlocked: {AUTHORED_LESSONS.length} across Levels 1 and 2.</p>
      </section>
    </div>
  );
}
