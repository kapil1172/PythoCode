import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Circle, TriangleAlert } from "lucide-react";
import { useProgress } from "@/components/learning/progress-provider";
import { AUTHORED_LESSONS, LEVELS, getLessonMeta } from "@/data/curriculum";
import { PROJECTS } from "@/data/projects";
import { dueReviewQuestions } from "@/lib/practice/question-bank";
import { addDaysToKey, isLessonDone, localDateKey, totalXp, xpForDate } from "@/lib/progress/rules";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Progress · PythoCode" },
      {
        name: "description",
        content: "Your XP, streak, topic mastery, weak areas, and review schedule.",
      },
    ],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  const { state, loaded } = useProgress();
  if (!loaded)
    return (
      <div className="page-container max-w-4xl">
        <p className="text-muted-foreground">Loading your progress…</p>
      </div>
    );
  const today = localDateKey();
  const week = Array.from({ length: 7 }, (_, i) => {
    const key = addDaysToKey(today, i - 6);
    return {
      key,
      xp: xpForDate(state, key),
      day: new Date(`${key}T12:00`).toLocaleDateString("en", { weekday: "short" }),
    };
  });
  const max = Math.max(state.dailyGoal, ...week.map((d) => d.xp));
  const done = AUTHORED_LESSONS.filter((l) => isLessonDone(state, l.id)).length;
  const right = state.attempts.filter((a) => a.correct).length;
  const due = dueReviewQuestions(state).length;
  const scheduled = Object.keys(state.reviewItems).length;
  const projectsDone = PROJECTS.filter((project) => state.projects[project.id]?.completedAt).length;
  const weakTopics = Object.values(state.mastery).filter((entry) => entry.level !== "mastered");
  const topics =
    state.attempts.length === 0
      ? []
      : [...new Set(state.attempts.map((a) => a.topicId ?? a.lessonId))].map((topicId) => {
          const all = state.attempts.filter((a) => (a.topicId ?? a.lessonId) === topicId);
          return {
            topicId,
            topic: getLessonMeta(topicId)?.title ?? all[0]?.topic ?? topicId,
            percent: Math.round((all.filter((a) => a.correct).length / all.length) * 100),
            count: all.length,
          };
        });
  const stats = [
    ["Total XP", totalXp(state)],
    ["Lessons", `${done}/${AUTHORED_LESSONS.length}`],
    [
      "Accuracy",
      state.attempts.length ? `${Math.round((right / state.attempts.length) * 100)}%` : "–",
    ],
    ["Projects", `${projectsDone}/${PROJECTS.length}`],
  ];

  return (
    <div className="page-container max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl font-bold">Progress</h1>
          <p className="mt-2 text-muted-foreground">XP, mastery, and what to review next.</p>
        </div>
        <Link to="/review" className="quest-cta">
          Review ({due} due)
          <ArrowRight aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="game-card lift p-4">
            <p className="display text-3xl font-bold">{value}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <section className="game-card mt-6 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">Last 7 days</h2>
          <span className="text-xs text-muted-foreground">
            Daily goal: {state.dailyGoal} XP · Best streak: {state.streak.longest} days
          </span>
        </div>
        <ul className="mt-4 flex h-48 gap-2">
          {week.map((d) => (
            <li
              key={d.key}
              className="flex flex-1 flex-col items-center justify-end gap-1 text-xs font-bold"
            >
              <span>{d.xp}</span>
              <span
                className="bar w-full"
                data-goal={d.xp >= state.dailyGoal}
                style={{ height: `${Math.max(4, (d.xp / max) * 75)}%` }}
              />
              <span className="text-muted-foreground">{d.day}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="game-card min-w-0 p-5">
          <h2 className="text-xl font-semibold">Topic mastery</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Mastered topics count as complete. Weak topics are worth another look.
          </p>
          <ul className="mt-4 space-y-3">
            {AUTHORED_LESSONS.map((lesson) => {
              const mastery = state.mastery[lesson.id];
              const completed = Boolean(state.completedLessons[lesson.id]);
              const done = isLessonDone(state, lesson.id);
              const label =
                mastery?.level === "mastered"
                  ? "Mastered"
                  : mastery?.level === "partial"
                    ? "Almost there"
                    : mastery?.level === "weak"
                      ? "Needs practice"
                      : done
                        ? "Completed"
                        : "Not started";
              const tone =
                mastery?.level === "mastered" || (done && !mastery)
                  ? "text-success"
                  : mastery?.level === "partial"
                    ? "text-warning"
                    : mastery?.level === "weak"
                      ? "text-destructive"
                      : "text-muted-foreground";
              return (
                <li
                  key={lesson.id}
                  className="flex flex-wrap items-center justify-between gap-2 text-sm"
                >
                  <span className="flex min-w-0 flex-1 items-center gap-2">
                    {done ? (
                      <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden="true" />
                    ) : mastery?.level === "weak" ? (
                      <TriangleAlert
                        className="size-4 shrink-0 text-destructive"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{lesson.title}</span>
                  </span>
                  <span className={`shrink-0 text-xs font-semibold ${tone}`}>
                    {label}
                    {mastery ? ` · ${mastery.correct}/${mastery.total}` : ""}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">
            {LEVELS.filter((level) => level.lessons.some((lesson) => lesson.authored)).length}{" "}
            levels open · {AUTHORED_LESSONS.length} lessons available now.
          </p>
        </section>

        <div className="min-w-0 space-y-5">
          <section className="game-card p-5">
            <h2 className="text-xl font-semibold">Review &amp; weak areas</h2>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg bg-secondary p-3">
                <p className="display text-2xl font-bold">{due}</p>
                <p className="text-xs text-muted-foreground">due now</p>
              </div>
              <div className="rounded-lg bg-secondary p-3">
                <p className="display text-2xl font-bold">{scheduled}</p>
                <p className="text-xs text-muted-foreground">scheduled</p>
              </div>
              <div className="rounded-lg bg-secondary p-3">
                <p className="display text-2xl font-bold">{weakTopics.length}</p>
                <p className="text-xs text-muted-foreground">not mastered</p>
              </div>
            </div>
            {weakTopics.length > 0 ? (
              <ul className="mt-4 space-y-2 text-sm">
                {weakTopics.slice(0, 6).map((entry) => (
                  <li key={entry.topicId} className="flex items-center justify-between gap-2">
                    <span className="truncate">
                      {getLessonMeta(entry.topicId)?.title ?? entry.topicId}
                    </span>
                    <Link
                      to="/placement"
                      search={{ topic: entry.topicId }}
                      className="shrink-0 text-xs font-medium text-primary underline underline-offset-2"
                    >
                      Test out
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                No weak topics recorded. Take a placement test or practise to see mastery here.
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/review"
                className="text-sm font-medium text-primary underline underline-offset-2"
              >
                Open review
              </Link>
              <Link
                to="/practice"
                className="text-sm font-medium text-primary underline underline-offset-2"
              >
                Practise weak topics
              </Link>
            </div>
          </section>

          <section className="game-card p-5">
            <h2 className="text-xl font-semibold">Accuracy by topic</h2>
            {topics.length === 0 && (
              <p className="mt-3 text-sm text-muted-foreground">Answer a question to see this.</p>
            )}
            {topics.map((t) => (
              <div key={t.topicId} className="mt-4">
                <p className="mb-1 flex justify-between gap-3 text-sm font-bold">
                  <span className="truncate">{t.topic}</span>
                  <span className="shrink-0">
                    {t.percent}% · {t.count} tries
                  </span>
                </p>
                <div className="meter">
                  <div style={{ width: `${t.percent}%` }} />
                </div>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
