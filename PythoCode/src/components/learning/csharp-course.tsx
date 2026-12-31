import { useState } from "react";
import { Check, ClipboardCheck, Play, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/components/learning/progress-provider";
import { CSHARP_LESSONS, csharpCodeMatches, type CSharpLesson } from "@/data/csharp-lessons";
import { isLessonDone } from "@/lib/progress/rules";

function shuffledOptions(lesson: CSharpLesson): CSharpLesson["question"]["options"] {
  return [...lesson.question.options].sort(() => Math.random() - 0.5);
}

function CSharpPlacement({ onDone }: { onDone(): void }) {
  const { skipLessons } = useProgress();
  const [order] = useState(() => CSHARP_LESSONS.map(shuffledOptions));
  const [index, setIndex] = useState(0);
  const [passed, setPassed] = useState<number>();

  const finish = (count: number) => {
    skipLessons(CSHARP_LESSONS.slice(0, count).map((lesson) => lesson.id));
    setPassed(count);
  };

  if (passed !== undefined) {
    return (
      <section className="game-card space-y-4 p-6" aria-live="polite">
        <h2 className="text-xl font-semibold">
          {passed > 0
            ? `You skipped ahead past ${passed} topic${passed > 1 ? "s" : ""}`
            : "Start from the beginning"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {passed > 0
            ? "Those lessons are marked complete. You can still revisit them any time."
            : "No lessons were skipped. Work through them from the first one."}
        </p>
        <Button onClick={onDone}>Continue</Button>
      </section>
    );
  }

  const lesson = CSHARP_LESSONS[index]!;
  const question = lesson.question;
  const options = order[index]!;
  const choose = (optionId: string) => {
    if (optionId !== question.answerId) finish(index);
    else if (index + 1 === CSHARP_LESSONS.length) finish(index + 1);
    else setIndex(index + 1);
  };

  return (
    <section className="game-card space-y-4 p-6">
      <p className="text-sm text-muted-foreground">
        Skip-ahead test, question {index + 1} of {CSHARP_LESSONS.length}. It stops at your first
        miss.
      </p>
      <h2 className="text-lg font-semibold">{question.prompt}</h2>
      <pre className="overflow-auto rounded-md bg-secondary p-3 font-mono text-sm">
        {lesson.code}
      </pre>
      <div className="grid gap-2">
        {options.map((option) => (
          <Button
            key={`${index}-${option.id}`}
            variant="outline"
            className="h-auto justify-start whitespace-pre-wrap py-3 text-left font-mono"
            onClick={() => choose(option.id)}
          >
            {option.text}
          </Button>
        ))}
      </div>
      <div className="flex gap-2">
        <Button variant="ghost" onClick={() => finish(index)}>
          I don&apos;t know
        </Button>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </section>
  );
}

export function CSharpCourse() {
  const { state, loaded, completeLesson } = useProgress();
  const [open, setOpen] = useState<number | undefined>();
  const [typed, setTyped] = useState("");
  const [status, setStatus] = useState<"ok" | "no">();
  const [testing, setTesting] = useState(false);

  if (!loaded) {
    return (
      <div className="page-container max-w-3xl">
        <p className="text-muted-foreground">Loading your lessons…</p>
      </div>
    );
  }

  const done = (lesson: CSharpLesson) => isLessonDone(state, lesson.id);
  const doneCount = CSHARP_LESSONS.filter(done).length;

  if (testing) {
    return (
      <div className="page-container max-w-3xl">
        <CSharpPlacement onDone={() => setTesting(false)} />
      </div>
    );
  }

  if (open === undefined) {
    const firstOpen = CSHARP_LESSONS.findIndex((lesson) => !done(lesson));
    return (
      <div className="page-container max-w-3xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">C# lessons</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {doneCount}/{CSHARP_LESSONS.length} complete. Type each example to check it.
            </p>
          </div>
          <Button variant="outline" onClick={() => setTesting(true)}>
            <ClipboardCheck aria-hidden="true" />
            Skip ahead
          </Button>
        </div>
        <ol className="grid gap-3">
          {CSHARP_LESSONS.map((lesson, index) => {
            const complete = done(lesson);
            const current =
              !complete && index === (firstOpen < 0 ? CSHARP_LESSONS.length : firstOpen);
            return (
              <li key={lesson.id}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(index);
                    setTyped("");
                    setStatus(undefined);
                  }}
                  className={`game-card flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-secondary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${
                    current ? "ring-2 ring-primary" : ""
                  }`}
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary font-mono text-sm">
                    {complete ? (
                      <Check className="size-5 text-primary" aria-hidden="true" />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{lesson.title}</span>
                    <span className="block text-sm text-muted-foreground">{lesson.text}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  const lesson = CSHARP_LESSONS[open]!;
  const complete = done(lesson);
  const check = () => {
    const ok = csharpCodeMatches(typed, lesson.code);
    setStatus(ok ? "ok" : "no");
    if (ok && !complete) completeLesson(lesson.id);
  };

  return (
    <div className="page-container max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{lesson.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            C# lessons · {doneCount}/{CSHARP_LESSONS.length} complete
          </p>
        </div>
        <Button variant="outline" onClick={() => setOpen(undefined)}>
          <RotateCcw aria-hidden="true" />
          All lessons
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {CSHARP_LESSONS.map((item, index) => (
          <Button
            key={item.id}
            size="sm"
            variant={index === open ? "default" : "outline"}
            aria-pressed={index === open}
            onClick={() => {
              setOpen(index);
              setTyped("");
              setStatus(undefined);
            }}
          >
            {done(item) ? "✓ " : ""}
            {item.title}
          </Button>
        ))}
      </div>
      <section className="game-card space-y-4 p-6">
        <p>{lesson.text}</p>
        <p className="text-sm text-muted-foreground">
          Type the example exactly. Whitespace and line breaks do not matter; spelling, capital
          letters, quotes and semicolons do.
        </p>
        <textarea
          aria-label="C# code"
          spellCheck={false}
          rows={7}
          value={typed}
          placeholder={lesson.code}
          onChange={(event) => {
            setTyped(event.target.value);
            setStatus(undefined);
          }}
          className="w-full rounded-md border bg-secondary p-3 font-mono text-sm placeholder:opacity-40"
        />
        <div className="flex flex-wrap gap-2">
          <Button disabled={!typed.trim()} onClick={check}>
            <Play aria-hidden="true" />
            Check code
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setTyped("");
              setStatus(undefined);
            }}
          >
            Clear
          </Button>
        </div>
        {status === "no" ? (
          <p className="text-sm text-destructive" role="alert">
            <X className="mr-1 inline size-4" aria-hidden="true" />
            Not quite. Check spelling, capital letters and semicolons.
          </p>
        ) : null}
        {status === "ok" ? (
          <div className="space-y-3" aria-live="polite">
            <p className="text-sm font-medium">Correct. This would print:</p>
            <pre className="rounded-md bg-secondary p-3 font-mono text-sm">{lesson.output}</pre>
            <div className="flex flex-wrap gap-2">
              {open + 1 < CSHARP_LESSONS.length ? (
                <Button
                  onClick={() => {
                    setOpen(open + 1);
                    setTyped("");
                    setStatus(undefined);
                  }}
                >
                  Continue
                </Button>
              ) : (
                <Button onClick={() => setOpen(undefined)}>Back to C# lessons</Button>
              )}
              <Button
                variant="outline"
                onClick={() => {
                  setOpen(undefined);
                  setTesting(true);
                }}
              >
                Test what you already know
              </Button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
