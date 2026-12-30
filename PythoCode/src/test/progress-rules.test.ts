import { describe, expect, it } from "vitest";
import {
  calculateStreak,
  completeLesson,
  createDefaultProgress,
  questionXpForResult,
} from "@/lib/progress/rules";
import { migrateProgress, LocalProgressRepository } from "@/lib/storage/progress-repository";
import { THEMES } from "@/lib/progress/types";

describe("Learning rules", () => {
  it("awards 20 XP only once per completed lesson", () => {
    const first = completeLesson(createDefaultProgress(), "l1-1");
    expect(first.xpAwarded).toBe(20);
    expect(completeLesson(first.state, "l1-1").xpAwarded).toBe(0);
  });
  it("awards 5 XP first try and 2 after a retry or hint", () => {
    const input = {
      questionId: "q",
      lessonId: "l1-1",
      topic: "Python",
      correct: true,
      attemptNumber: 1,
      usedHint: false,
    };
    expect(questionXpForResult(createDefaultProgress(), input)).toBe(5);
    expect(questionXpForResult(createDefaultProgress(), { ...input, attemptNumber: 2 })).toBe(2);
    expect(questionXpForResult(createDefaultProgress(), { ...input, usedHint: true })).toBe(2);
    expect(questionXpForResult(createDefaultProgress(), { ...input, correct: false })).toBe(0);
  });
  it("earns a freeze after seven qualified days and spends it on one missed day", () => {
    const dates = Array.from(
      { length: 7 },
      (_, index) => `2026-12-${String(index + 1).padStart(2, "0")}`,
    );
    expect(calculateStreak(dates, new Date(2026, 11, 7)).freezes).toBe(1);
    expect(calculateStreak([...dates, "2026-12-09"], new Date(2026, 11, 9))).toMatchObject({
      current: 9,
      freezes: 0,
    });
  });
  it("adds 50 chapter XP after all nine Level 1 lessons", () => {
    let state = createDefaultProgress();
    for (let index = 1; index < 9; index++) state = completeLesson(state, `l1-${index}`).state;
    expect(completeLesson(state, "l1-9").chapterXpAwarded).toBe(50);
  });
});
describe("Saved progress", () => {
  it("saves first-time answers and completion without replaying setup", () => {
    const repo = new LocalProgressRepository();
    const welcome = { completed: true, motivation: "Grow my career", experience: "I’m brand new" };
    repo.save({ ...createDefaultProgress(), dailyGoal: 20, welcome });
    expect(repo.load()).toMatchObject({ welcome, dailyGoal: 20 });
    expect(migrateProgress({ schemaVersion: 1 }).welcome?.completed).toBe(false);
  });
  it.each(THEMES)("round-trips the $label theme and playground code", ({ id }) => {
    const repo = new LocalProgressRepository();
    const state = { ...createDefaultProgress(id), playgroundCode: 'print("saved")' };
    repo.save(state);
    expect(repo.load()).toMatchObject({ theme: id, playgroundCode: 'print("saved")' });
    expect(repo.import(repo.export(state))).toEqual(state);
  });
  it("rejects a newer schema", () => {
    expect(() => migrateProgress({ schemaVersion: 999 })).toThrow("newer version");
  });
});
