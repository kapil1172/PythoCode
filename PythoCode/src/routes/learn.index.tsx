import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, LockKeyhole, Play, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useProgress } from "@/components/learning/progress-provider";
import { AUTHORED_LESSONS, LEVELS, getFirstIncompleteLesson, getLessonMeta } from "@/data/curriculum";
import type { LessonMeta } from "@/data/lesson-types";

export const Route = createFileRoute("/learn/")({
  head: () => ({ meta: [{ title: "Learn · PythoCode" }, { name: "description", content: "Follow the eight-level Python curriculum and complete nine fully authored Level 1 lessons." }, { property: "og:title", content: "Learn · PythoCode" }, { property: "og:description", content: "A structured Python path with real lessons and runnable examples." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: LearnPage,
});

const trailX = (index: number) => [50, 68, 50, 32][index % 4] ?? 50;
const trailPath = (count: number) => Array.from({ length: count }, (_, i) => {
  const y = i * 136 + 68;
  return i === 0 ? `M ${trailX(0)} ${y}` : `C ${trailX(i - 1)} ${y - 68}, ${trailX(i)} ${y - 68}, ${trailX(i)} ${y}`;
}).join(" ");

function LearnPage() {
  const { state } = useProgress();
  const navigate = useNavigate();
  const [pending, setPending] = useState<LessonMeta | undefined>();
  const completedIds = Object.keys(state.completedLessons);
  const firstIncomplete = getFirstIncompleteLesson(completedIds);
  const completedCount = AUTHORED_LESSONS.filter((lesson) => state.completedLessons[lesson.id]).length;

  const openLesson = (lesson: LessonMeta) => {
    if (!lesson.authored) return;
    const isCompleted = Boolean(state.completedLessons[lesson.id]);
    const isCurrent = lesson.id === firstIncomplete.id;
    if (!isCompleted && !isCurrent) {
      setPending(lesson);
      return;
    }
    void navigate({ to: "/learn/$lessonId", params: { lessonId: lesson.id } });
  };

  return (
    <div className="page-container max-w-6xl">
      <div className="flex items-center justify-between gap-5"><h1 className="text-3xl font-semibold tracking-tight">Your lessons</h1><span className="shrink-0 text-sm font-medium text-muted-foreground">{completedCount}/{AUTHORED_LESSONS.length} complete</span></div>
      <div className="meter mt-6"><div style={{ width: `${completedCount / AUTHORED_LESSONS.length * 100}%` }} /></div>
      <div className="mt-8 space-y-6">
        {LEVELS.map((level) => <section key={level.id} aria-labelledby={`${level.id}-title`}>
          {level.number === 1 ? <>
            <div className="mb-5 flex items-center gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent font-mono text-primary">01</span><h2 id={`${level.id}-title`} className="text-xl font-semibold">{level.title}</h2></div>
            <div className="trail">
              <svg viewBox={`0 0 100 ${level.lessons.length * 136}`} preserveAspectRatio="none" aria-hidden="true">
                <path d={trailPath(level.lessons.length)} stroke="var(--border)" />
                <path d={trailPath(Math.min(level.lessons.length, completedCount + 1))} stroke="var(--snake)" />
              </svg>
              <ol>{level.lessons.map((lesson, index) => {
                const completed = Boolean(state.completedLessons[lesson.id]);
                const current = lesson.id === firstIncomplete.id && !completed;
                const x = trailX(index);
                return <li key={lesson.id}>
                  <button type="button" onClick={() => openLesson(lesson)} aria-label={`${lesson.title}${completed ? ", completed" : current ? ", start here" : ""}`} className={`node ${completed ? "done" : current ? "current" : ""}`} style={{ left: `${x}%` }}>{completed ? <Check className="size-8" aria-hidden="true" /> : current ? <Play className="size-8" aria-hidden="true" /> : index + 1}</button>
                  <span className="node-label" style={x > 50 ? { right: `calc(${100 - x}% + 52px)`, textAlign: "right" } : { left: `calc(${x}% + 52px)` }}>{lesson.title}</span>
                </li>;
              })}</ol>
            </div>
          </> : <details className="game-card"><summary className="flex cursor-pointer list-none items-center gap-3 p-4"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary font-mono text-sm text-muted-foreground">{String(level.number).padStart(2, "0")}</span><h2 id={`${level.id}-title`} className="min-w-0 flex-1 text-sm font-medium">{level.title}</h2><span className="shrink-0 text-xs text-muted-foreground">Coming soon</span></summary><ol className="space-y-3 border-t px-5 py-4 text-sm text-muted-foreground">{level.lessons.map((lesson) => <li key={lesson.id} className="flex items-center gap-3"><LockKeyhole className="size-3.5 shrink-0" aria-hidden="true" />{lesson.title}</li>)}</ol></details>}
        </section>)}
      </div>
      <Dialog open={Boolean(pending)} onOpenChange={(open) => { if (!open) setPending(undefined); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Build the foundation first?</DialogTitle><DialogDescription>{pending?.title} is available to explore, but it builds on earlier concepts. You can review those first or go anyway.</DialogDescription></DialogHeader>
          <div className="rounded-md bg-secondary p-4"><h3 className="text-sm font-medium">Earlier concepts</h3><ul className="mt-2 space-y-2 text-sm">{pending?.prerequisites.map((id) => <li key={id} className="flex gap-2"><Sparkles className="mt-0.5 size-4 text-primary" aria-hidden="true" />{getLessonMeta(id)?.title ?? id}</li>)}</ul></div>
          <DialogFooter><Button variant="outline" onClick={() => { setPending(undefined); void navigate({ to: "/learn/$lessonId", params: { lessonId: firstIncomplete.id } }); }}>Start from {firstIncomplete.title}<ArrowRight aria-hidden="true" /></Button><Button onClick={() => { if (pending) void navigate({ to: "/learn/$lessonId", params: { lessonId: pending.id } }); setPending(undefined); }}>Go anyway<ArrowRight aria-hidden="true" /></Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
