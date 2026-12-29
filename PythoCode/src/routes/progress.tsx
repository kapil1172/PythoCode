import { createFileRoute } from "@tanstack/react-router";
import { useProgress } from "@/components/learning/progress-provider";
import { AUTHORED_LESSONS } from "@/data/curriculum";
import { addDaysToKey, localDateKey, totalXp, xpForDate } from "@/lib/progress/rules";

export const Route = createFileRoute("/progress")({
  head: () => ({ meta: [{ title: "Progress · PythoCode" }] }),
  component: ProgressPage,
});

function ProgressPage() {
  const { state } = useProgress();
  const today = localDateKey();
  const week = Array.from({ length: 7 }, (_, i) => {
    const key = addDaysToKey(today, i - 6);
    return { key, xp: xpForDate(state, key), day: new Date(`${key}T12:00`).toLocaleDateString("en", { weekday: "short" }) };
  });
  const max = Math.max(state.dailyGoal, ...week.map((d) => d.xp));
  const done = AUTHORED_LESSONS.filter((l) => state.completedLessons[l.id]).length;
  const right = state.attempts.filter((a) => a.correct).length;
  const topics = [...new Set(state.attempts.map((a) => a.topic))].map((topic) => {
    const all = state.attempts.filter((a) => a.topic === topic);
    return { topic, percent: Math.round((all.filter((a) => a.correct).length / all.length) * 100) };
  });
  const stats = [
    ["Total XP", totalXp(state)],
    ["Lessons", `${done}/${AUTHORED_LESSONS.length}`],
    ["Accuracy", state.attempts.length ? `${Math.round((right / state.attempts.length) * 100)}%` : "–"],
  ];

  return (
    <div className="page-container max-w-3xl">
      <h1 className="text-4xl font-bold">Progress</h1>
      <div className="mt-6 grid grid-cols-3 gap-3">
        {stats.map(([label, value]) => <div key={label} className="game-card lift p-4"><p className="display text-3xl font-bold">{value}</p><p className="text-sm text-muted-foreground">{label}</p></div>)}
      </div>
      <section className="game-card mt-6 p-5">
        <h2 className="text-xl font-semibold">Last 7 days</h2>
        <ul className="mt-4 flex h-48 gap-2">
          {week.map((d) => (
            <li key={d.key} className="flex flex-1 flex-col items-center justify-end gap-1 text-xs font-bold">
              <span>{d.xp}</span>
              <span className="bar w-full" data-goal={d.xp >= state.dailyGoal} style={{ height: `${Math.max(4, (d.xp / max) * 75)}%` }} />
              <span className="text-muted-foreground">{d.day}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="game-card mt-6 p-5">
        <h2 className="text-xl font-semibold">Accuracy by topic</h2>
        {topics.length === 0 && <p className="mt-3 text-sm text-muted-foreground">Answer a question to see this.</p>}
        {topics.map((t) => (
          <div key={t.topic} className="mt-4">
            <p className="mb-1 flex justify-between gap-3 text-sm font-bold"><span>{t.topic}</span><span>{t.percent}%</span></p>
            <div className="meter"><div style={{ width: `${t.percent}%` }} /></div>
          </div>
        ))}
      </section>
    </div>
  );
}
