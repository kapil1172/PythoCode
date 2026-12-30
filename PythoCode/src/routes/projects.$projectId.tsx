import { useEffect, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  Lightbulb,
  ListChecks,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CodeRunner } from "@/components/python/code-runner";
import { useProgress } from "@/components/learning/progress-provider";
import { getProject, type Project } from "@/data/projects";

export const Route = createFileRoute("/projects/$projectId")({
  loader: ({ params }) => {
    if (!getProject(params.projectId)) throw notFound();
  },
  head: ({ params }) => {
    const project = getProject(params.projectId);
    return {
      meta: [
        { title: `${project?.title ?? "Project"} · PythoCode` },
        { name: "description", content: project?.summary ?? "A guided Python project." },
      ],
    };
  },
  component: ProjectRoute,
});

function ProjectRoute() {
  const { projectId } = Route.useParams();
  const { loaded } = useProgress();
  const project = getProject(projectId);
  if (!project)
    return (
      <div className="page-container max-w-3xl">
        <p className="text-muted-foreground">
          Project not found.{" "}
          <Link to="/projects" className="text-primary underline">
            Back to projects
          </Link>
        </p>
      </div>
    );
  if (!loaded)
    return (
      <div className="page-container max-w-3xl">
        <p className="text-muted-foreground">Loading your project…</p>
      </div>
    );
  return <ProjectWorkspace key={project.id} project={project} />;
}

function ProjectWorkspace({ project }: { project: Project }) {
  const { state, setProjectCode, toggleProjectMilestone, completeProject } = useProgress();
  const progress = state.projects[project.id];
  const completedIds = progress?.milestones ?? [];
  const firstOpen = project.milestones.find((milestone) => !completedIds.includes(milestone.id));
  const [activeId, setActiveId] = useState(firstOpen?.id ?? project.milestones[0]!.id);
  const [showHint, setShowHint] = useState(false);
  useEffect(() => {
    setShowHint(false);
  }, [activeId]);
  const active =
    project.milestones.find((milestone) => milestone.id === activeId) ?? project.milestones[0]!;
  const doneCount = project.milestones.filter((milestone) =>
    completedIds.includes(milestone.id),
  ).length;
  const allDone = doneCount === project.milestones.length;
  const completed = Boolean(progress?.completedAt);
  const code = progress?.code ?? project.starterCode;

  const handleSuccess = () => {
    if (completedIds.includes(active.id)) return;
    toggleProjectMilestone(project.id, active.id);
    toast.success("Milestone complete", { description: active.title });
  };

  const finishProject = () => {
    const awarded = completeProject(project.id);
    if (awarded > 0)
      toast.success("Project complete!", {
        description: `You earned ${awarded} XP for ${project.title}.`,
      });
  };

  return (
    <div className="page-container max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to projects
        </Link>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock3 className="size-3.5" aria-hidden="true" />
          {project.level} · {project.estimatedMinutes} min
        </span>
      </div>
      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{project.title}</h1>
          <p className="mt-2 max-w-3xl text-muted-foreground">{project.summary}</p>
        </div>
        {completed ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1.5 text-sm font-semibold text-success">
            <CheckCircle2 className="size-4" aria-hidden="true" />
            Project complete
          </span>
        ) : null}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <div className="space-y-5">
          <section className="game-card p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <ListChecks className="size-5 text-primary" aria-hidden="true" />
                Requirements
              </h2>
              <span className="text-xs font-medium text-muted-foreground">
                {doneCount}/{project.milestones.length} milestones
              </span>
            </div>
            <div
              className="meter mt-3"
              role="progressbar"
              aria-label="Project milestone progress"
              aria-valuemin={0}
              aria-valuemax={project.milestones.length}
              aria-valuenow={doneCount}
            >
              <div style={{ width: `${(doneCount / project.milestones.length) * 100}%` }} />
            </div>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              {project.requirements.map((requirement) => (
                <li key={requirement} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                  <span>{requirement}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 rounded-md bg-secondary/60 p-3 text-sm">
              <p className="font-semibold">Good to know</p>
              <ul className="mt-1 space-y-1 text-muted-foreground">
                {project.notes.map((note) => (
                  <li key={note}>• {note}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="game-card p-5">
            <h2 className="text-lg font-semibold">Milestones</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pick a milestone, build it in the editor, then press Run to run its tests. Passing
              marks it complete automatically.
            </p>
            <ol className="mt-4 space-y-2">
              {project.milestones.map((milestone) => {
                const done = completedIds.includes(milestone.id);
                const isActive = milestone.id === active.id;
                return (
                  <li key={milestone.id}>
                    <button
                      type="button"
                      onClick={() => setActiveId(milestone.id)}
                      aria-current={isActive ? "step" : undefined}
                      className={`flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${isActive ? "border-primary bg-accent text-accent-foreground" : "bg-card hover:bg-secondary"} ${done ? "border-success/60" : ""}`}
                    >
                      {done ? (
                        <CheckCircle2
                          className="mt-0.5 size-4 shrink-0 text-success"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{milestone.title}</span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {done
                            ? "Completed — you can re-run the tests any time."
                            : milestone.description}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="mt-5 border-t pt-4">
              {completed ? (
                <p className="text-sm font-medium text-success">
                  All milestones complete and project submitted. Revisit the editor whenever you
                  like.
                </p>
              ) : allDone ? (
                <>
                  <p className="text-sm text-muted-foreground">
                    Every milestone is passing. Submit the project to collect your XP.
                  </p>
                  <Button className="mt-3" onClick={finishProject}>
                    Complete project
                  </Button>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Finish all milestones to unlock the Complete project button.
                </p>
              )}
            </div>
          </section>
        </div>

        <div className="min-w-0">
          <section className="game-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Current milestone
            </p>
            <h2 className="mt-1 text-xl font-semibold">{active.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{active.description}</p>
            <div className="mt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowHint((value) => !value)}
                aria-expanded={showHint}
              >
                <Lightbulb aria-hidden="true" />
                {showHint ? "Hide hint" : "Show hint"}
              </Button>
              {showHint ? (
                <p className="mt-3 rounded-md bg-secondary p-3 text-sm leading-6">
                  <span className="font-medium">Hint: </span>
                  {active.hint}
                </p>
              ) : null}
            </div>
          </section>
          <div className="mt-4">
            <CodeRunner
              initialCode={project.starterCode}
              code={code}
              onCodeChange={(next) => setProjectCode(project.id, next)}
              testCode={active.tests}
              onTestSuccess={handleSuccess}
              resetKey={`${project.id}:${active.id}`}
              placeholder="# Write your project code here, then press Run to run the milestone tests"
              ariaLabel={`${project.title} code editor`}
              canTrace={false}
              hideTrace
            />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Your code and completed milestones are saved automatically on this device. The milestone
            tests run against the code currently in the editor.
          </p>
        </div>
      </div>
    </div>
  );
}
