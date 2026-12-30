import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Braces, Check, ClipboardCheck, Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PythonReadiness } from "@/components/python/python-readiness";
import { useProgress } from "./progress-provider";

const MOTIVATIONS = [
  "Build something of my own",
  "Grow my career",
  "Make everyday tasks easier",
  "Just curious",
];
const EXPERIENCES = ["I'm brand new", "I've tried a little", "I know another language"];

export function WelcomeScreen() {
  const { state, finishWelcome } = useProgress();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [motivation, setMotivation] = useState("");
  const [experience, setExperience] = useState("");
  const [goal, setGoal] = useState<20 | 50 | 100>(state.dailyGoal);

  const finish = (next: "home" | "placement" = "home") => {
    finishWelcome(motivation, experience, goal);
    if (next === "placement") void navigate({ to: "/placement" });
  };
  const options = step === 1 ? MOTIVATIONS : EXPERIENCES;
  const selected = step === 1 ? motivation : experience;

  return (
    <div className="welcome-screen">
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-7 sm:px-10">
        <span className="text-xl font-semibold tracking-tight">
          PythoCode<span className="text-primary">.</span>
        </span>
        <Button variant="ghost" size="sm" onClick={() => finish()}>
          {step === 0 ? "Skip to Home" : "Skip setup"}
          <ArrowRight aria-hidden="true" />
        </Button>
      </header>
      <main className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-6 py-10 sm:px-10 lg:grid-cols-2 lg:gap-20">
        <section key={step} className="welcome-enter min-w-0">
          {step === 0 ? (
            <>
              <h1 className="text-5xl font-semibold leading-[1.08] tracking-[-0.055em] sm:text-7xl">
                Your ideas.
                <br />
                <span className="text-primary">
                  Written in
                  <br />
                  Python.
                </span>
              </h1>
              <p className="mt-6 max-w-sm text-lg leading-7 text-muted-foreground">
                Learn by running real code. One small lesson at a time.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Button size="lg" onClick={() => setStep(1)}>
                  Get started
                  <ArrowRight aria-hidden="true" />
                </Button>
                <Button size="lg" variant="outline" onClick={() => finish("placement")}>
                  <ClipboardCheck aria-hidden="true" />I know some Python
                </Button>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                New to coding? Start with the lessons. Already know basics? Take the placement test.
              </p>
              <div className="mt-6">
                <PythonReadiness />
              </div>
            </>
          ) : (
            <>
              <div className="mb-8 flex gap-2" aria-label={`Setup step ${step} of 3`}>
                {[1, 2, 3].map((item) => (
                  <span
                    key={item}
                    className={`h-1.5 w-12 rounded-full ${item <= step ? "bg-primary" : "bg-border"}`}
                  />
                ))}
              </div>
              <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                {step === 1
                  ? "Why do you want to learn?"
                  : step === 2
                    ? "Have you coded before?"
                    : "Choose your daily goal."}
              </h1>
              <div className="mt-7 grid gap-3">
                {step < 3 ? (
                  options.map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={selected === option}
                      onClick={() => (step === 1 ? setMotivation(option) : setExperience(option))}
                      className={`flex min-h-16 items-center justify-between gap-3 rounded-xl border px-5 text-left font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${selected === option ? "border-primary bg-accent text-accent-foreground" : "bg-card hover:bg-secondary"}`}
                    >
                      {option}
                      {selected === option ? (
                        <Check className="size-5 shrink-0" aria-hidden="true" />
                      ) : null}
                    </button>
                  ))
                ) : (
                  <>
                    {([20, 50, 100] as const).map((value) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={goal === value}
                        onClick={() => setGoal(value)}
                        className={`flex min-h-16 items-center justify-between rounded-xl border px-5 text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${goal === value ? "border-primary bg-accent text-accent-foreground" : "bg-card hover:bg-secondary"}`}
                      >
                        <span className="font-medium">{value} XP</span>
                        <span className="text-sm">
                          {value === 20
                            ? "Easy start"
                            : value === 50
                              ? "Steady pace"
                              : "Extra practice"}
                        </span>
                      </button>
                    ))}
                    {experience !== EXPERIENCES[0] ? (
                      <button
                        type="button"
                        onClick={() => finish("placement")}
                        className="flex min-h-16 items-center gap-3 rounded-xl border border-dashed px-5 text-left text-sm font-medium transition-colors hover:bg-secondary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ClipboardCheck
                          className="size-5 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span>
                          <span className="block">Test my knowledge first</span>
                          <span className="text-xs font-normal text-muted-foreground">
                            Take the placement test and start at the right lesson.
                          </span>
                        </span>
                      </button>
                    ) : null}
                  </>
                )}
              </div>
              <div className="mt-8 flex justify-between gap-3">
                <Button variant="ghost" onClick={() => setStep(step - 1)}>
                  <ArrowLeft aria-hidden="true" />
                  Back
                </Button>
                <Button
                  size="lg"
                  disabled={step < 3 && !selected}
                  onClick={() => (step === 3 ? finish() : setStep(step + 1))}
                >
                  {step === 3 ? "Go to Home" : "Continue"}
                  <ArrowRight aria-hidden="true" />
                </Button>
              </div>
              <div className="mt-7">
                <PythonReadiness />
              </div>
            </>
          )}
        </section>
        <div
          className={`welcome-art relative min-w-0 ${step === 0 ? "block" : "hidden lg:block"}`}
          aria-hidden="true"
        >
          <div className="welcome-halo" />
          <div className="welcome-grid" />
          <div className="welcome-code-window relative rounded-2xl border bg-card p-6 shadow-xl sm:p-8">
            <div className="flex items-center justify-between border-b pb-5">
              <span className="font-mono text-xs text-muted-foreground">hello.py</span>
              <Code2 className="size-4 text-primary" />
            </div>
            <div className="space-y-3 py-9 font-mono text-sm sm:text-base">
              <p>
                <span className="mr-5 text-code-comment">1</span>
                <span className="text-code-comment"># Start with an idea</span>
              </p>
              <p>
                <span className="mr-5 text-code-comment">2</span>idea ={" "}
                <span className="text-code-string">"something new"</span>
              </p>
              <p>
                <span className="mr-5 text-code-comment">3</span>
                <span className="text-code-function">print</span>(idea)
              </p>
            </div>
            <div className="rounded-lg bg-secondary px-4 py-5 font-mono text-sm">
              <span className="mr-3 text-success">&gt;_</span>something new
              <span className="welcome-cursor ml-1 inline-block h-4 w-1.5 bg-primary align-middle" />
            </div>
          </div>
          <div className="welcome-float absolute -top-6 right-7 flex size-16 items-center justify-center rounded-2xl border bg-accent text-primary">
            <Braces className="size-7" />
          </div>
          <div className="welcome-float absolute -bottom-6 left-6 rounded-full border bg-card px-5 py-3 text-sm font-medium">
            <span className="mr-2 text-success">✓</span>Idea → code
          </div>
        </div>
      </main>
      <footer className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-7 text-xs text-muted-foreground sm:px-10">
        <span>No installs. Just Python.</span>
      </footer>
    </div>
  );
}
