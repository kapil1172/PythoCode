import { afterEach, describe, expect, it } from "vitest";
import { CSHARP_LESSONS, csharpCodeMatches } from "@/data/csharp-lessons";
import {
  completeLesson,
  createDefaultProgress,
  isLessonDone,
  skipLessons,
  totalXp,
} from "@/lib/progress/rules";
import { LocalProgressRepository, migrateProgress } from "@/lib/storage/progress-repository";

afterEach(() => {
  window.localStorage.clear();
});

describe("C# course lessons", () => {
  it("has six unique lessons with a valid answer for every question", () => {
    expect(CSHARP_LESSONS.map((lesson) => lesson.id)).toEqual([
      "cs-1",
      "cs-2",
      "cs-3",
      "cs-4",
      "cs-5",
      "cs-6",
    ]);
    for (const lesson of CSHARP_LESSONS) {
      expect(lesson.code.trim().length).toBeGreaterThan(0);
      expect(lesson.output.trim().length).toBeGreaterThan(0);
      expect(lesson.question.prompt.trim().length).toBeGreaterThan(0);
      expect(lesson.question.options.length).toBeGreaterThanOrEqual(3);
      expect(lesson.question.options.some((option) => option.id === lesson.question.answerId)).toBe(
        true,
      );
    }
  });

  it("checks typed code ignoring whitespace and comments but not strings or case", () => {
    const expected = CSHARP_LESSONS[3]!.code;
    expect(csharpCodeMatches(expected, expected)).toBe(true);
    expect(
      csharpCodeMatches(
        'int age=20; // set the age\nif(age>=18){Console.WriteLine("Adult");}',
        expected,
      ),
    ).toBe(true);
    expect(
      csharpCodeMatches('Console.WriteLine("Hello, C#!");', 'Console.WriteLine("Hello, C#!");'),
    ).toBe(true);
    expect(
      csharpCodeMatches('console.WriteLine("Hello, C#!");', 'Console.WriteLine("Hello, C#!");'),
    ).toBe(false);
    expect(
      csharpCodeMatches('Console.WriteLine("Hello C#!");', 'Console.WriteLine("Hello, C#!");'),
    ).toBe(false);
    expect(
      csharpCodeMatches('Console.WriteLine("Hello, C#!")', 'Console.WriteLine("Hello, C#!");'),
    ).toBe(false);
  });
});

describe("C# course progress", () => {
  it("awards lesson XP once and counts the lesson as done", () => {
    const first = completeLesson(createDefaultProgress(), "cs-1");
    expect(first.xpAwarded).toBe(20);
    expect(isLessonDone(first.state, "cs-1")).toBe(true);
    expect(completeLesson(first.state, "cs-1").xpAwarded).toBe(0);
  });

  it("does not award the Python chapter bonus for C# lessons", () => {
    let state = createDefaultProgress();
    for (const lesson of CSHARP_LESSONS) state = completeLesson(state, lesson.id).state;
    expect(state.xpEvents.some((event) => event.kind === "chapter")).toBe(false);
    expect(state.xpEvents.filter((event) => event.kind === "lesson")).toHaveLength(6);
  });

  it("skip-ahead marks earlier lessons done without granting XP", () => {
    const start = createDefaultProgress();
    const skipped = skipLessons(start, ["cs-1", "cs-2", "cs-3"]);
    expect(totalXp(skipped)).toBe(0);
    expect(["cs-1", "cs-2", "cs-3"].every((id) => isLessonDone(skipped, id))).toBe(true);
    expect(isLessonDone(skipped, "cs-4")).toBe(false);
    expect(skipLessons(skipped, ["cs-1", "cs-2"])).toBe(skipped);
    expect(skipLessons(start, [])).toBe(start);
  });

  it("saves the selected course and falls back to Python for unknown values", () => {
    const repo = new LocalProgressRepository();
    const state = { ...createDefaultProgress("graphite-dark"), course: "csharp" as const };
    repo.save(state);
    expect(repo.load()).toMatchObject({ course: "csharp", theme: "graphite-dark" });
    expect(migrateProgress({ schemaVersion: 3, course: "rust" }).course).toBe("python");
    expect(migrateProgress({ schemaVersion: 1 }).course).toBe("python");
    expect(createDefaultProgress().course).toBe("python");
    expect(JSON.parse(repo.export(state))).toMatchObject({ course: "csharp" });
  });
});
