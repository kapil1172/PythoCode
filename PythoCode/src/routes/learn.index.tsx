import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, ClipboardCheck, LockKeyhole, Play, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useProgress } from "@/components/learning/progress-provider";
import { CSharpCourse } from "@/components/learning/csharp-course";
import { questionsForLesson } from "@/data/assessment";
import { AUTHORED_LESSONS, LEVELS, getLessonMeta } from "@/data/curriculum";
import type { LessonMeta } from "@/data/lesson-types";
import { isLessonDone, prerequisitesMet } from "@/lib/progress/rules";

export const Route = createFileRoute("/learn/")({
  head: () => ({
    meta: [
      { title: "Learn · PythoCode" },
      {
        name: "description",
        content:
          "Follow the Python curriculum with fully authored lessons, placement tests, and topic mastery.",
      },
      { property: "og:title", content: "Learn · PythoCode" },
      {
        property: "og:description",
        content: "A structured Python path with real lessons, placement, and runnable examples.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LearnPage,
});

function LearnPage() {
  const { state, loaded } = useProgress();
  const navigate = useNavigate();
  const [pending, setPending] = useState<LessonMeta | undefined>();
  if (!loaded)
    return (
      <div className="page-container max-w-4xl">
        <p className="text-muted-foreground">Loading your lessons…</p>
      </div>
    );

  if (state.course === "csharp") return <CSharpCourse />;

  const doneCount = (lesson: LessonMeta) => isLessonDone(state, lesson.id);
  const completedCount = AUTHORED_LESSONS.filter(doneCount).length;
  const current = AUTHORED_LESSONS.find((lesson) => !doneCount(lesson));
  const placementLesson = state.placement
    ? getLessonMeta(state.placement.recommendedLessonId)
    : undefined;

  const openLesson = (lesson: LessonMeta) => {
    if (!lesson.authored) return;
    if (doneCount(lesson) || prerequisitesMet(state, lesson.id)) {
      void navigate({ to: "/learn/$lessonId", params: { lessonId: lesson.id } });
      return;
    }
    setPending(lesson);
  };

  const unmetPrerequisites = (lesson: LessonMeta) =>
    lesson.prerequisites
      .filter((id) => !isLessonDone(state, id))
      .map((id) => getLessonMeta(id))
      .filter((item): item is LessonMeta => item !== undefined);

  return (
    <div className="page-container max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-3xl font-semibold tracking-tight">Your lessons</h1>
        <span className="shrink-0 text-sm font-medium text-muted-foreground">
          {completedCount}/{AUTHORED_LESSONS.length} complete
        </span>
      </div>
      <div
        className="meter mt-5"
        role="progressbar"
        aria-label="Curriculum progress"
        aria-valuemin={0}
        aria-valuemax={AUTHORED_LESSONS.length}
        aria-valuenow={completedCount}
      >
        <div style={{ width: `${(completedCount / AUTHORED_LESSONS.length) * 100}%` }} />
      </div>

      <section className="game-card mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex min-w-0 items-start gap-3">
          <ClipboardCheck className="mt-1 size-6 shrink-0 text-primary" aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="font-semibold">
              {state.placement ? "Placement test completed" : "Already know some Python?"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {state.placement
                ? `Recommended starting lesson: ${placementLesson?.title ?? state.placement.recommendedLessonId}. Retake the test any time to update your starting point.`
                : "Take a short placement test with concept checks and coding tasks to mark topics you already know as mastered, or test out of a single lesson below."}
            </p>
          </div>
        </div>
        <Link to="/placement" className="quest-cta shrink-0">
          {state.placement ? "Retake placement" : "Take placement test"}
          <ArrowRight aria-hidden="true" />
        </Link>
      </section>

      <div className="mt-8 space-y-8">
        {LEVELS.map((level) => {
          const authoredLessons = level.lessons.filter((lesson) => lesson.authored);
          if (authoredLessons.length === 0) {
            return (
              <details key={level.id} className="game-card">
                <summary className="flex cursor-pointer list-none items-center gap-3 p-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary font-mono text-sm text-muted-foreground">
                    {String(level.number).padStart(2, "0")}
                  </span>
                  <h2 id={`${level.id}-title`} className="min-w-0 flex-1 text-sm font-medium">
                    {level.title}
                  </h2>
                  <span className="shrink-0 text-xs text-muted-foreground">Coming soon</span>
                </summary>
                <ol className="space-y-3 border-t px-5 py-4 text-sm text-muted-foreground">
                  {level.lessons.map((lesson) => (
                    <li key={lesson.id} className="flex items-center gap-3">
                      <LockKeyhole className="size-3.5 shrink-0" aria-hidden="true" />
                      {lesson.title}
                    </li>
                  ))}
                </ol>
              </details>
            );
          }
          const levelDone = authoredLessons.filter(doneCount).length;
          return (
            <section key={level.id} aria-labelledby={`${level.id}-title`}>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent font-mono text-primary">
                  {String(level.number).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 id={`${level.id}-title`} className="text-xl font-semibold">
                    {level.title}
                  </h2>
                  <p className="text-sm text-muted-foreground">{level.description}</p>
                </div>
                <span className="text-xs font-medium text-muted-foreground">
                  {levelDone}/{authoredLessons.length} done
                </span>
              </div>
              <ol className="lesson-path space-y-4">
                {level.lessons.map((lesson, index) => {
                  const completed = Boolean(state.completedLessons[lesson.id]);
                  const mastered = state.mastery[lesson.id]?.level === "mastered";
                  const done = doneCount(lesson);
                  const isCurrent = current?.id === lesson.id;
                  const canTestOut = lesson.authored && questionsForLesson(lesson.id).length > 0;
                  const needsFoundation =
                    lesson.authored && !done && !prerequisitesMet(state, lesson.id);
                  return (
                    <li
                      key={lesson.id}
                      className={`game-card flex flex-wrap items-center gap-3 p-4 ${isCurrent ? "border-primary" : ""}`}
                    >
                      <span
                        className={`flex size-10 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${done ? "border-success bg-success text-success-foreground" : isCurrent ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary text-muted-foreground"}`}
                        aria-hidden="true"
                      >
                        {done ? (
                          <Check className="size-5" />
                        ) : isCurrent ? (
                          <Play className="size-4" />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold">
                            {lesson.authored ? (
                              lesson.title
                            ) : (
                              <span className="text-muted-foreground">{lesson.title}</span>
                            )}
                          </h3>
                          {mastered ? (
                            <span className="rounded-full bg-success/15 px-2 py-0.5 text-xs font-semibold text-success">
                              Mastered
                            </span>
                          ) : completed ? (
                            <span className="rounded-full bg-success/15 px-2 py-0.5 text-xs font-semibold text-success">
                              Completed
                            </span>
                          ) : null}
                          {isCurrent ? (
                            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">
                              Start here
                            </span>
                          ) : null}
                          {needsFoundation ? (
                            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                              Needs earlier lessons
                            </span>
                          ) : null}
                        </div>
                        {!lesson.authored ? (
                          <p className="mt-1 text-xs text-muted-foreground">Coming soon</p>
                        ) : isCurrent ? (
                          <p className="mt-1 text-xs text-muted-foreground">
                            Recommended next lesson.
                          </p>
                        ) : null}
                      </div>
                      {lesson.authored ? (
                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          {canTestOut && !mastered ? (
                            <Link
                              to="/placement"
                              search={{ topic: lesson.id }}
                              className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors hover:bg-secondary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              Test out
                            </Link>
                          ) : null}
                          <Button
                            size="sm"
                            variant={done ? "outline" : isCurrent ? "default" : "secondary"}
                            onClick={() => openLesson(lesson)}
                          >
                            {done ? "Review" : isCurrent ? "Start" : "Open"}
                            <ArrowRight aria-hidden="true" />
                          </Button>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>

      <Dialog
        open={Boolean(pending)}
        onOpenChange={(open) => {
          if (!open) setPending(undefined);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Build the foundation first?</DialogTitle>
            <DialogDescription>
              {pending?.title} builds on earlier concepts. You can review those first, test out if
              you already know the topic, or go anyway.
            </DialogDescription>
          </DialogHeader>
          {pending ? (
            <div className="rounded-md bg-secondary p-4">
              <h3 className="text-sm font-medium">Earlier concepts</h3>
              <ul className="mt-2 space-y-2 text-sm">
                {unmetPrerequisites(pending).map((item) => (
                  <li key={item.id} className="flex gap-2">
                    <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{item.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <DialogFooter>
            {pending && questionsForLesson(pending.id).length > 0 ? (
              <Button variant="outline" asChild>
                <Link
                  to="/placement"
                  search={{ topic: pending.id }}
                  onClick={() => setPending(undefined)}
                >
                  Test out of this topic
                </Link>
              </Button>
            ) : null}
            <Button
              variant="outline"
              onClick={() => {
                setPending(undefined);
                if (current)
                  void navigate({ to: "/learn/$lessonId", params: { lessonId: current.id } });
              }}
            >
              Start from {current?.title ?? "the beginning"}
            </Button>
            <Button
              onClick={() => {
                if (pending)
                  void navigate({ to: "/learn/$lessonId", params: { lessonId: pending.id } });
                setPending(undefined);
              }}
            >
              Go anyway
              <ArrowRight aria-hidden="true" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
