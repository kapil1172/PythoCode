import { createFileRoute, Link } from "@tanstack/react-router";
import { useProgress } from "@/components/learning/progress-provider";
import { AUTHORED_LESSONS, LEVELS, getLessonMeta } from "@/data/curriculum";
import { PROJECTS } from "@/data/projects";
import { dueReviewQuestions } from "@/lib/practice/question-bank";
import { isLessonDone, totalXp } from "@/lib/progress/rules";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile · PythoCode" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { state, loaded, setCourse } = useProgress();
  if (!loaded)
    return (
      <div className="page-container max-w-4xl">
        <p className="text-muted-foreground">Loading your profile…</p>
      </div>
    );
  const xp = totalXp(state);
  const done = AUTHORED_LESSONS.filter((l) => isLessonDone(state, l.id)).length;
  const level1 = LEVELS[0]!;
  const level1Done = level1.lessons.every((lesson) => isLessonDone(state, lesson.id));
  const level2 = LEVELS[1]!;
  const level2Done = level2.lessons.every((lesson) => isLessonDone(state, lesson.id));
  const projectsDone = PROJECTS.filter((project) => state.projects[project.id]?.completedAt).length;
  const placementLesson = state.placement
    ? getLessonMeta(state.placement.recommendedLessonId)
    : undefined;
  const due = dueReviewQuestions(state).length;
  const badges = [
    { icon: "🐣", name: "First steps", goal: "Finish a lesson", earned: done >= 1 },
    { icon: "⚡", name: "Charged up", goal: "Earn 100 XP", earned: xp >= 100 },
    {
      icon: "🔥",
      name: "On fire",
      goal: "Reach a 3 day streak",
      earned: state.streak.longest >= 3,
    },
    { icon: "🐍", name: "Pythonista", goal: "Finish Level 1", earned: level1Done },
    { icon: "🧭", name: "Decisive", goal: "Finish Level 2", earned: level2Done },
    {
      icon: "🛠️",
      name: "Builder",
      goal: `Complete ${PROJECTS.length} projects`,
      earned: projectsDone >= PROJECTS.length,
    },
  ];
  const stats = [
    ["Total XP", xp],
    ["Day streak", state.streak.current],
    ["Best streak", state.streak.longest],
    ["Lessons", `${done}/${AUTHORED_LESSONS.length}`],
  ];

  return (
    <div className="page-container max-w-4xl">
      <section className="quest-hero flex flex-wrap items-center gap-6 p-8">
        <span className="avatar size-24 text-4xl">
          {(state.name || "P").charAt(0).toUpperCase()}
        </span>
        <div className="min-w-56 flex-1">
          <h1 className="text-4xl font-bold">{state.name || "Your profile"}</h1>
          <p className="mt-1 font-bold">Level {Math.floor(xp / 100) + 1}</p>
          <div className="meter mt-3">
            <div style={{ width: `${xp % 100}%` }} />
          </div>
          <p className="mt-2 text-sm">{100 - (xp % 100)} XP to the next level</p>
          {!state.name && (
            <button
              type="button"
              className="quest-cta mt-4"
              onClick={() => window.dispatchEvent(new Event("pypath:open-settings"))}
            >
              Add your name
            </button>
          )}
        </div>
      </section>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="game-card lift p-5">
            <p className="display text-3xl font-bold">{value}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <section className="mt-6">
        <h2 className="text-xl font-semibold">Course</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose what the Learn page teaches you. Progress is kept for both courses.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              ["python", "Python"],
              ["csharp", "C#"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={state.course === id}
              onClick={() => setCourse(id)}
              className={`game-card px-6 py-3 font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${
                state.course === id ? "ring-2 ring-primary" : "hover:bg-secondary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="game-card mt-6 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Placement &amp; mastery</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {state.placement
                ? `Placement test completed. Recommended start: ${placementLesson?.title ?? state.placement.recommendedLessonId}.`
                : "No placement test yet. You can take it at any time to skip topics you already know."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/placement" className="quest-cta">
              {state.placement ? "Retake test" : "Take placement test"}
            </Link>
            <Link
              to="/review"
              className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-medium hover:bg-secondary"
            >
              Review · {due} due
            </Link>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Placement answers and test-out passes mark topics as mastered, which counts as completing
          those lessons. Practice questions update mastery as you go.
        </p>
      </section>

      <h2 className="mt-8 text-2xl font-semibold">Badges</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {badges.map((b) => (
          <li
            key={b.name}
            className={`game-card lift flex items-center gap-4 p-4 ${b.earned ? "" : "opacity-60"}`}
          >
            <span className={`text-4xl ${b.earned ? "" : "grayscale"}`} aria-hidden="true">
              {b.icon}
            </span>
            <span>
              <span className="display block text-lg">{b.name}</span>
              <span className="text-sm text-muted-foreground">{b.earned ? "Earned" : b.goal}</span>
            </span>
          </li>
        ))}
      </ul>
      <Link to="/learn" className="quest-cta mt-8">
        Keep learning
      </Link>
    </div>
  );
}
