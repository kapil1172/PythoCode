import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Code2, Flame, Pause, Play, Zap } from "lucide-react";
import { useProgress } from "@/components/learning/progress-provider";
import { Button } from "@/components/ui/button";
import { AUTHORED_LESSONS } from "@/data/curriculum";
import { getLesson } from "@/data/lessons";
import { currentLessonFor, localDateKey, totalXp, xpForDate } from "@/lib/progress/rules";
import { WelcomeScreen } from "@/components/learning/welcome-screen";
import { PythonReadiness } from "@/components/python/python-readiness";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Home · PythoCode" }, { name: "description", content: "Your Python lessons, daily goal, and next step in one place." }, { property: "og:title", content: "Home · PythoCode" }, { property: "og:description", content: "Learn Python with hands-on lessons and real code." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: HomePage,
});

function HomePage() {
  const { state, loaded, setName, setDailyGoal } = useProgress();
  const [nameDraft, setNameDraft] = useState("");
  const [paused, setPaused] = useState(false);
  if (!loaded) return <div className="page-container"><p className="text-muted-foreground">Loading…</p></div>;
  if (!state.welcome?.completed) return <WelcomeScreen />;
  const count = AUTHORED_LESSONS.filter((lesson) => state.completedLessons[lesson.id]).length;
  const lesson = getLesson(currentLessonFor(state).id) ?? getLesson("l1-1")!;
  const started = state.xpEvents.length > 0 || (state.lessonProgress[lesson.id]?.stepIndex ?? 0) > 0;
  const todayXp = xpForDate(state, localDateKey());

  return <div className="page-container max-w-6xl">
    <div className="mb-4"><PythonReadiness /></div>
    <section className="quest-hero relative isolate grid overflow-hidden sm:grid-cols-[1.2fr_0.8fr]">
      <div className="relative z-10 p-6 sm:p-10">
        <h1 className="max-w-lg text-4xl font-semibold tracking-tight sm:text-5xl">{state.name ? `${started ? "Welcome back" : "Let's code"}, ${state.name}.` : "Learn Python."}</h1>
        <p className="mt-4 text-lg font-bold">{started ? lesson.title : "Your first lesson is ready."}</p>
        <div className="mt-8 flex flex-wrap gap-3"><Link className="quest-cta" to="/learn/$lessonId" params={{ lessonId: lesson.id }}>{started ? "Continue lesson" : "Start your first lesson"}<ArrowRight aria-hidden="true" /></Link><Button asChild variant="secondary" size="lg"><Link to="/code">Try the playground</Link></Button></div>
        {!state.name ? <form className="mt-7 flex max-w-sm gap-2" onSubmit={(event) => { event.preventDefault(); if (nameDraft.trim()) setName(nameDraft.trim()); }}><label htmlFor="home-name" className="sr-only">Your name (optional)</label><input id="home-name" maxLength={40} value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} placeholder="Add your name (optional)" className="min-w-0 flex-1 rounded-lg border bg-background text-foreground px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-ring" /><Button variant="secondary" type="submit" disabled={!nameDraft.trim()}>Save name</Button></form> : null}
      </div>
      <div className={`code-orbit ${paused ? "is-paused" : ""}`} aria-hidden="true"><div className="orbit-ring orbit-ring-outer" /><div className="orbit-ring orbit-ring-inner" /><div className="orbit-core"><Code2 className="size-12" /></div><span className="orbit-chip orbit-chip-one font-mono">print("hello")</span><span className="orbit-chip orbit-chip-two font-mono">hello<span className="ml-3 text-success">✓</span></span><span className="orbit-dot" /></div>
      <Button variant="ghost" size="icon-sm" className="hero-motion-toggle absolute right-3 bottom-3 z-10 text-primary-foreground" aria-label={paused ? "Play hero animation" : "Pause hero animation"} onClick={() => setPaused(!paused)}>{paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}</Button>
    </section>

    <section className="mt-7 grid grid-cols-3 gap-3 sm:gap-5" aria-label="Learning summary">
      {[{ label: "Total XP", value: totalXp(state), icon: Zap }, { label: "Day streak", value: state.streak.current, icon: Flame }, { label: "Lessons done", value: `${count}/${AUTHORED_LESSONS.length}`, icon: Code2 }].map(({ label, value, icon: Icon }) => <div key={label} className="game-card p-4 sm:p-5"><Icon className="mb-2 size-8 text-primary" aria-hidden="true" /><p className="display text-3xl font-bold">{value}</p><p className="mt-1 text-xs text-muted-foreground sm:text-sm">{label}</p></div>)}
    </section>

    <div className="mt-7 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
      <section className="game-card p-6"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">Your course</h2><Link to="/learn" className="inline-flex items-center gap-1 text-sm font-medium text-primary">View lessons<ArrowRight className="size-4" aria-hidden="true" /></Link></div><h3 className="mt-6 font-medium">Python Fundamentals</h3><p className="mt-2 text-sm text-muted-foreground">{count} of {AUTHORED_LESSONS.length} lessons complete</p><div className="meter mt-4" role="progressbar" aria-label="Course progress" aria-valuenow={count} aria-valuemin={0} aria-valuemax={AUTHORED_LESSONS.length}><div style={{ width: `${count / AUTHORED_LESSONS.length * 100}%` }} /></div>{count > 0 ? <p className="mt-5 text-sm text-muted-foreground">Next: {lesson.title}</p> : null}</section>
      <section className="game-card p-6"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">Daily goal</h2><span className="text-sm text-muted-foreground">{todayXp}/{state.dailyGoal} XP</span></div><div className="mt-6 grid grid-cols-3 gap-2">{([20, 50, 100] as const).map((goal) => <button key={goal} type="button" onClick={() => setDailyGoal(goal)} aria-pressed={state.dailyGoal === goal} className={`rounded-lg border py-3 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${state.dailyGoal === goal ? "border-primary bg-accent text-accent-foreground" : "hover:bg-secondary"}`}>{goal} XP</button>)}</div><div className="meter mt-4" role="progressbar" aria-label="Daily XP progress" aria-valuenow={Math.min(todayXp, state.dailyGoal)} aria-valuemin={0} aria-valuemax={state.dailyGoal}><div style={{ width: `${Math.min(100, todayXp / state.dailyGoal * 100)}%` }} /></div></section>
    </div>
  </div>;
}
