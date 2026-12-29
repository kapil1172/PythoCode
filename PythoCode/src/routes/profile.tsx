import { createFileRoute, Link } from "@tanstack/react-router";
import { useProgress } from "@/components/learning/progress-provider";
import { AUTHORED_LESSONS } from "@/data/curriculum";
import { totalXp } from "@/lib/progress/rules";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile · PythoCode" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { state } = useProgress();
  const xp = totalXp(state);
  const done = AUTHORED_LESSONS.filter((l) => state.completedLessons[l.id]).length;
  const badges = [
    { icon: "🐣", name: "First steps", goal: "Finish a lesson", earned: done >= 1 },
    { icon: "⚡", name: "Charged up", goal: "Earn 100 XP", earned: xp >= 100 },
    { icon: "🔥", name: "On fire", goal: "Reach a 3 day streak", earned: state.streak.longest >= 3 },
    { icon: "🐍", name: "Pythonista", goal: "Finish Level 1", earned: done === AUTHORED_LESSONS.length },
  ];
  const stats = [["Total XP", xp], ["Day streak", state.streak.current], ["Best streak", state.streak.longest], ["Lessons", `${done}/${AUTHORED_LESSONS.length}`]];

  return (
    <div className="page-container max-w-4xl">
      <section className="quest-hero flex flex-wrap items-center gap-6 p-8">
        <span className="avatar size-24 text-4xl">{(state.name || "P").charAt(0).toUpperCase()}</span>
        <div className="min-w-56 flex-1">
          <h1 className="text-4xl font-bold">{state.name || "Your profile"}</h1>
          <p className="mt-1 font-bold">Level {Math.floor(xp / 100) + 1}</p>
          <div className="meter mt-3"><div style={{ width: `${xp % 100}%` }} /></div>
          <p className="mt-2 text-sm">{100 - (xp % 100)} XP to the next level</p>
          {!state.name && <button type="button" className="quest-cta mt-4" onClick={() => window.dispatchEvent(new Event("pypath:open-settings"))}>Add your name</button>}
        </div>
      </section>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map(([label, value]) => <div key={label} className="game-card lift p-5"><p className="display text-3xl font-bold">{value}</p><p className="text-sm text-muted-foreground">{label}</p></div>)}
      </div>
      <h2 className="mt-8 text-2xl font-semibold">Badges</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {badges.map((b) => <li key={b.name} className={`game-card lift flex items-center gap-4 p-4 ${b.earned ? "" : "opacity-60"}`}><span className={`text-4xl ${b.earned ? "" : "grayscale"}`} aria-hidden="true">{b.icon}</span><span><span className="display block text-lg">{b.name}</span><span className="text-sm text-muted-foreground">{b.earned ? "Earned" : b.goal}</span></span></li>)}
      </ul>
      <Link to="/learn" className="quest-cta mt-8">Keep learning</Link>
    </div>
  );
}
