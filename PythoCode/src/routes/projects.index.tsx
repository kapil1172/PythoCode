import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Clock3, FolderCode } from "lucide-react";
import { useProgress } from "@/components/learning/progress-provider";
import { PROJECTS } from "@/data/projects";
import { PROJECT_XP } from "@/lib/progress/rules";

export const Route = createFileRoute("/projects/")({
  head: () => ({
    meta: [
      { title: "Projects · PythoCode" },
      {
        name: "Description",
        content:
          "Build real Python projects with requirements, milestones, hints, and automatic tests.",
      },
    ],
  }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const { state } = useProgress();
  return (
    <div className="page-container max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold">Projects</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Apply what you learn by building complete programs. Each project has clear requirements,
            guided milestones with hints, and real tests you run in your browser. Finish every
            milestone to earn {PROJECT_XP} XP.
          </p>
        </div>
        <ButtonLink />
      </div>
      <div className="mt-7 grid gap-5">
        {PROJECTS.map((project) => {
          const progress = state.projects[project.id];
          const done =
            progress?.milestones.filter((id) =>
              project.milestones.some((milestone) => milestone.id === id),
            ).length ?? 0;
          const total = project.milestones.length;
          const completed = Boolean(progress?.completedAt);
          return (
            <article key={project.id} className="game-card lift p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                      <FolderCode className="size-3.5" aria-hidden="true" />
                      {project.level}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock3 className="size-3.5" aria-hidden="true" />
                      {project.estimatedMinutes} min
                    </span>
                    {completed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success">
                        <CheckCircle2 className="size-3.5" aria-hidden="true" />
                        Completed
                      </span>
                    ) : null}
                  </div>
                  <h2 className="mt-2 text-xl font-semibold">{project.title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{project.summary}</p>
                </div>
                <Link
                  to="/projects/$projectId"
                  params={{ projectId: project.id }}
                  className="quest-cta shrink-0"
                >
                  {completed ? "Open project" : done > 0 ? "Continue project" : "Start project"}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </div>
              <div className="mt-5 flex items-center gap-3 text-xs text-muted-foreground">
                <div
                  className="meter flex-1"
                  role="progressbar"
                  aria-label={`${project.title} milestones`}
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-valuenow={done}
                >
                  <div style={{ width: `${(done / total) * 100}%` }} />
                </div>
                <span className="shrink-0 font-medium">
                  {done}/{total} milestones
                </span>
              </div>
              <ul className="mt-3 flex flex-wrap gap-2 text-xs">
                {project.milestones.map((milestone) => {
                  const milestoneDone = progress?.milestones.includes(milestone.id) ?? false;
                  return (
                    <li
                      key={milestone.id}
                      className={`rounded-full border px-2.5 py-1 ${milestoneDone ? "border-success/50 bg-success/10 text-success" : "text-muted-foreground"}`}
                    >
                      {milestoneDone ? "✓ " : ""}
                      {milestone.title}
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function ButtonLink() {
  return (
    <Link to="/learn" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
      Review lessons
      <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );
}
