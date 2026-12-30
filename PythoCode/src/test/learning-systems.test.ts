import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ASSESSMENT_QUESTIONS,
  placementQuestions,
  questionsForLesson,
  type AssessmentChoice,
} from "@/data/assessment";
import {
  ALL_LESSONS,
  AUTHORED_LESSONS,
  LEVELS,
  PLANNED_LESSONS,
  getLessonMeta,
} from "@/data/curriculum";
import { LESSONS, getLesson } from "@/data/lessons";
import { PROJECTS } from "@/data/projects";
import {
  missedQuestions,
  dueReviewQuestions,
  QUESTION_BANK,
  topicOptions,
} from "@/lib/practice/question-bank";
import {
  summarizePlacement,
  summarizeTopicTestOut,
  type AssessmentAnswer,
} from "@/lib/progress/placement";
import {
  applyAssessmentResults,
  applyQuestionResult,
  completeLesson,
  completeProject,
  createDefaultProgress,
  isLessonDone,
  isLessonMastered,
  localDateKey,
  prerequisitesMet,
  setProjectCode,
  toggleProjectMilestone,
  totalXp,
} from "@/lib/progress/rules";
import {
  LocalProgressRepository,
  PROGRESS_BACKUP_KEY,
  PROGRESS_STORAGE_KEY,
  migrateProgress,
} from "@/lib/storage/progress-repository";
import type { ProgressState } from "@/lib/progress/types";

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe("Curriculum and lesson invariants", () => {
  it("keeps Level 1 at nine lessons and Level 2 at seven authored lessons", () => {
    expect(LEVELS[0]?.lessons.map((lesson) => lesson.id)).toEqual([
      "l1-1",
      "l1-2",
      "l1-3",
      "l1-4",
      "l1-5",
      "l1-6",
      "l1-7",
      "l1-8",
      "l1-9",
    ]);
    expect(LEVELS[1]?.lessons.map((lesson) => lesson.id)).toEqual([
      "l2-1",
      "l2-2",
      "l2-3",
      "l2-4",
      "l2-5",
      "l2-6",
      "l2-7",
    ]);
    expect(
      LEVELS.slice(2).every((level) => level.lessons.every((lesson) => !lesson.authored)),
    ).toBe(true);
  });

  it("has lesson data for every authored lesson and none for planned lessons", () => {
    expect(AUTHORED_LESSONS.length).toBe(LESSONS.length);
    for (const lesson of AUTHORED_LESSONS) {
      expect(getLesson(lesson.id), `missing data for ${lesson.id}`).toBeDefined();
      expect(lesson.topicId).toBe(lesson.id);
    }
    for (const lesson of PLANNED_LESSONS) {
      expect(
        getLesson(lesson.id),
        `planned lesson ${lesson.id} should not have data`,
      ).toBeUndefined();
    }
  });

  it("keeps prerequisites valid and ordered", () => {
    const seen = new Set<string>();
    for (const lesson of ALL_LESSONS) {
      expect(seen.has(lesson.id), `duplicate lesson id ${lesson.id}`).toBe(false);
      for (const prerequisite of lesson.prerequisites) {
        expect(
          seen.has(prerequisite),
          `${lesson.id} depends on missing or later lesson ${prerequisite}`,
        ).toBe(true);
      }
      seen.add(lesson.id);
    }
  });

  it("makes every coding exercise active: no prefilled solution, clear task and hints", () => {
    for (const lesson of LESSONS) {
      expect(lesson.steps.length).toBeGreaterThan(2);
      const stepIds = new Set<string>();
      for (const step of lesson.steps) {
        expect(stepIds.has(step.id), `duplicate step ${lesson.id}:${step.id}`).toBe(false);
        stepIds.add(step.id);
        if (step.type !== "try") continue;
        const starter = step.starterCode.trim();
        const solution = step.solution.trim();
        expect(starter, `${lesson.id}:${step.id} must not be prefilled with the solution`).not.toBe(
          solution,
        );
        if (starter) {
          expect(
            starter,
            `${lesson.id}:${step.id} starter must be a partial start only`,
          ).not.toContain(solution);
          expect(
            solution.startsWith(starter),
            `${lesson.id}:${step.id} starter leaks the whole solution`,
          ).toBe(false);
        }
        expect(step.tests, `${lesson.id}:${step.id} needs validation tests`).toContain("assert");
        expect(step.hint.length, `${lesson.id}:${step.id} needs a hint`).toBeGreaterThan(10);
        expect(
          step.placeholder?.length,
          `${lesson.id}:${step.id} needs an editor placeholder`,
        ).toBeGreaterThan(5);
        expect(
          step.syntaxReference?.length,
          `${lesson.id}:${step.id} needs a syntax reference`,
        ).toBeGreaterThan(5);
      }
      expect(
        lesson.steps.some((step) => step.type === "try"),
        `${lesson.id} needs a coding exercise`,
      ).toBe(true);
    }
  });

  it("gives every demonstration reference code and an output check or error flag", () => {
    let demos = 0;
    for (const lesson of LESSONS) {
      for (const step of lesson.steps) {
        if (step.type !== "code") continue;
        demos += 1;
        expect(
          step.code.trim().length,
          `${lesson.id}:${step.id} needs reference code`,
        ).toBeGreaterThan(0);
        expect(
          step.expectedOutput.length,
          `${lesson.id}:${step.id} needs expected output`,
        ).toBeGreaterThan(0);
        expect(
          Boolean(step.expectedError),
          `${lesson.id}:${step.id} error flag must match an error output`,
        ).toBe(/Error:/.test(step.expectedOutput));
      }
    }
    expect(demos).toBeGreaterThan(0);
  });

  it("starts new playgrounds empty so learners must type code before running", () => {
    expect(createDefaultProgress("graphite").playgroundCode).toBe("");
  });

  it("gives every authored lesson assessment coverage and a mixed placement test", () => {
    const ids = new Set<string>();
    for (const question of ASSESSMENT_QUESTIONS) {
      expect(ids.has(question.id), `duplicate assessment id ${question.id}`).toBe(false);
      ids.add(question.id);
      expect(
        getLessonMeta(question.lessonId)?.authored,
        `assessment ${question.id} points at unknown lesson`,
      ).toBe(true);
    }
    for (const lesson of AUTHORED_LESSONS) {
      expect(
        questionsForLesson(lesson.id).length,
        `${lesson.id} has no assessment questions`,
      ).toBeGreaterThanOrEqual(2);
    }
    const placement = placementQuestions();
    expect(placement).toHaveLength(AUTHORED_LESSONS.length);
    expect(placement.some((question) => question.kind === "choice")).toBe(true);
    expect(placement.some((question) => question.kind === "code")).toBe(true);
    for (const question of placement) {
      if (question.kind === "code") {
        expect(question.starterCode.trim()).not.toBe(question.solution.trim());
        expect(question.tests).toContain("assert");
      }
    }
    expect(new Set(placement.map((question) => question.lessonId)).size).toBe(
      AUTHORED_LESSONS.length,
    );
  });

  it("builds a unified question bank with unique ids and every topic filter", () => {
    const ids = new Set(QUESTION_BANK.map((question) => question.id));
    expect(ids.size).toBe(QUESTION_BANK.length);
    expect(QUESTION_BANK.some((question) => question.kind === "choice")).toBe(true);
    expect(QUESTION_BANK.some((question) => question.kind === "code")).toBe(true);
    const topics = topicOptions();
    expect(topics).toHaveLength(AUTHORED_LESSONS.length);
    expect(topics.reduce((sum, topic) => sum + topic.count, 0)).toBe(QUESTION_BANK.length);
  });

  it("gives every project runnable milestones with tests and no solution code", () => {
    const ids = new Set(PROJECTS.map((project) => project.id));
    expect(ids.size).toBe(PROJECTS.length);
    for (const project of PROJECTS) {
      expect(project.milestones.length).toBeGreaterThanOrEqual(2);
      expect(project.requirements.length).toBeGreaterThan(0);
      for (const milestone of project.milestones) {
        expect(milestone.tests).toContain("assert");
        expect(milestone.hint.length).toBeGreaterThan(5);
        expect(milestone.description.length).toBeGreaterThan(5);
      }
    }
  });
});

function answer(
  question: (typeof ASSESSMENT_QUESTIONS)[number],
  correct: boolean,
): AssessmentAnswer {
  if (question.kind === "choice") {
    if (correct) return { question, correct: true };
    const wrong = question.options.find(
      (option) => option.id !== (question as AssessmentChoice).answerId,
    )!;
    return { question: { ...question, answerId: wrong.id }, correct: false };
  }
  return { question, correct };
}

describe("Question results, mastery and review scheduling", () => {
  it("records attempts, XP, review schedule and practice mastery", () => {
    const base = createDefaultProgress();
    const day = new Date(2026, 11, 20, 10);
    const input = {
      lessonId: "l1-2",
      topic: "Your first program: print()",
      correct: true,
      attemptNumber: 1,
      usedHint: false,
    };
    let state: ProgressState = base;
    let awarded = 0;
    for (const questionId of ["l1-2:q1", "l1-2:q2", "l1-2:q3"]) {
      const result = applyQuestionResult(state, { ...input, questionId, timestamp: day });
      state = result.state;
      awarded += result.xpAwarded;
    }
    expect(awarded).toBe(15);
    expect(state.attempts).toHaveLength(3);
    expect(state.mastery["l1-2"]).toMatchObject({
      level: "mastered",
      correct: 3,
      total: 3,
      source: "practice",
    });
    expect(isLessonDone(state, "l1-2")).toBe(true);
    expect(state.reviewItems["l1-2:q1"]).toMatchObject({
      lastResult: "correct",
      intervalDays: 3,
      lapses: 0,
    });
    // XP is only awarded once per question per day.
    expect(
      applyQuestionResult(state, { ...input, questionId: "l1-2:q1", timestamp: day }).xpAwarded,
    ).toBe(0);
    // Same-day practice mastery must not award chapter XP for just one lesson.
    expect(state.xpEvents.some((event) => event.kind === "chapter")).toBe(false);
  });

  it("does not call one or two correct answers mastery", () => {
    const input = {
      lessonId: "l1-2",
      topic: "print",
      correct: true,
      attemptNumber: 1,
      usedHint: false,
    };
    let state = applyQuestionResult(createDefaultProgress(), { ...input, questionId: "q1" }).state;
    expect(state.mastery["l1-2"]?.level).toBe("partial");
    state = applyQuestionResult(state, { ...input, questionId: "q2" }).state;
    expect(state.mastery["l1-2"]?.level).toBe("partial");
    expect(isLessonMastered(state, "l1-2")).toBe(false);
  });

  it("schedules wrong answers for tomorrow with a lapse and grows correct intervals up to 60 days", () => {
    const start = new Date(2026, 11, 10, 10);
    const wrong = applyQuestionResult(createDefaultProgress(), {
      questionId: "q",
      lessonId: "l1-1",
      topic: "Intro",
      correct: false,
      attemptNumber: 1,
      usedHint: false,
      timestamp: start,
    }).state;
    expect(wrong.reviewItems["q"]).toMatchObject({
      dueDate: "2026-12-11",
      intervalDays: 1,
      lastResult: "incorrect",
      lapses: 1,
    });
    let state: ProgressState = wrong;
    const intervals: number[] = [];
    for (let index = 0; index < 7; index += 1) {
      state = applyQuestionResult(state, {
        questionId: "q",
        lessonId: "l1-1",
        topic: "Intro",
        correct: true,
        attemptNumber: 1,
        usedHint: false,
        timestamp: start,
      }).state;
      intervals.push(state.reviewItems["q"]!.intervalDays);
    }
    expect(intervals).toEqual([3, 6, 12, 24, 48, 60, 60]);
    expect(state.reviewItems["q"]!.lapses).toBe(1);
  });

  it("never downgrades placement mastery with practice evidence", () => {
    let state = applyAssessmentResults(
      createDefaultProgress(),
      [{ topicId: "l1-2", level: "mastered", correct: 2, total: 2 }],
      "test-out",
    );
    state = applyQuestionResult(state, {
      questionId: "x",
      lessonId: "l1-2",
      topic: "print",
      correct: false,
      attemptNumber: 1,
      usedHint: false,
    }).state;
    expect(state.mastery["l1-2"]?.level).toBe("mastered");
    expect(state.mastery["l1-2"]?.source).toBe("test-out");
    expect(isLessonMastered(state, "l1-2")).toBe(true);
  });

  it("surfaces missed questions, due review items and topic filters from real state", () => {
    const now = new Date();
    const fourDaysAgo = new Date(now.getTime() - 4 * 86_400_000);
    const twoDaysAgo = new Date(now.getTime() - 2 * 86_400_000);
    const state = applyQuestionResult(
      applyQuestionResult(createDefaultProgress(), {
        questionId: "l1-2:try",
        lessonId: "l1-2",
        topic: "Your first program: print()",
        correct: true,
        attemptNumber: 1,
        usedHint: false,
        timestamp: fourDaysAgo,
      }).state,
      {
        questionId: "l1-1:check",
        lessonId: "l1-1",
        topic: "What is programming?",
        correct: false,
        attemptNumber: 1,
        usedHint: false,
        timestamp: twoDaysAgo,
      },
    ).state;
    expect(
      dueReviewQuestions(state, localDateKey(now))
        .map((question) => question.id)
        .sort(),
    ).toEqual(["l1-1:check", "l1-2:try"]);
    expect(missedQuestions(state).map((question) => question.id)).toEqual(["l1-1:check"]);
    expect(missedQuestions(state, "l1-2")).toHaveLength(0);
    // Fixing the missed question removes it from the missed list.
    const fixed = applyQuestionResult(state, {
      questionId: "l1-1:check",
      lessonId: "l1-1",
      topic: "What is programming?",
      correct: true,
      attemptNumber: 2,
      usedHint: false,
      timestamp: now,
    }).state;
    expect(missedQuestions(fixed)).toHaveLength(0);
  });
});

describe("Placement, test-out and chapter awards", () => {
  const placement = placementQuestions();

  it("recommends the first topic that was not mastered, or the next lesson after a clean run", () => {
    const firstFive = placement.slice(0, 5).map((question) => answer(question, true));
    const clean = summarizePlacement(firstFive, new Date(2026, 11, 20));
    expect(clean.placement.recommendedLessonId).toBe(AUTHORED_LESSONS[5]!.id);
    expect(clean.entries.every((entry) => entry.level === "mastered")).toBe(true);

    const withGap = firstFive.map((item, index) =>
      index === 2 ? answer(placement[2]!, false) : item,
    );
    expect(summarizePlacement(withGap).placement.recommendedLessonId).toBe(AUTHORED_LESSONS[2]!.id);

    const everything = placement.map((question) => answer(question, true));
    expect(summarizePlacement(everything).placement.recommendedLessonId).toBe(
      AUTHORED_LESSONS.at(-1)!.id,
    );
    expect(summarizePlacement([]).placement.recommendedLessonId).toBe(AUTHORED_LESSONS[0]!.id);
  });

  it("only marks a test-out mastered when every question is correct", () => {
    expect(
      summarizeTopicTestOut("l1-2", [
        { question: placement[0]!, correct: true },
        { question: placement[0]!, correct: false },
      ]),
    ).toMatchObject({ level: "partial", correct: 1, total: 2 });
    expect(
      summarizeTopicTestOut("l1-2", [
        { question: placement[0]!, correct: true },
        { question: placement[0]!, correct: true },
      ]),
    ).toMatchObject({ level: "mastered", correct: 2, total: 2 });
    expect(
      summarizeTopicTestOut("l1-2", [{ question: placement[0]!, correct: false }]),
    ).toMatchObject({ level: "weak", correct: 0, total: 1 });
  });

  it("marks mastered lessons as done, unlocks prerequisites and awards chapter XP once per level", () => {
    const level1 = LEVELS[0]!.lessons;
    const entries = level1.map((lesson) => ({
      topicId: lesson.id,
      level: "mastered" as const,
      correct: 1,
      total: 1,
    }));
    const state = applyAssessmentResults(createDefaultProgress(), entries, "placement", {
      completedAt: "2026-12-20T10:00:00.000Z",
      recommendedLessonId: "l2-1",
      topics: {},
    });
    expect(level1.every((lesson) => isLessonDone(state, lesson.id))).toBe(true);
    expect(state.mastery["l2-1"]).toBeUndefined();
    expect(state.currentLessonId).toBe("l2-1");
    expect(prerequisitesMet(state, "l2-1")).toBe(true);
    expect(prerequisitesMet(state, "l2-2")).toBe(false);
    expect(
      state.xpEvents.filter((event) => event.kind === "chapter").map((event) => event.sourceId),
    ).toEqual(["level-1"]);
    expect(totalXp(state)).toBe(50);
    // Reapplying the same result does not double-award chapter XP.
    const again = applyAssessmentResults(state, entries, "placement");
    expect(again.xpEvents.filter((event) => event.kind === "chapter")).toHaveLength(1);
    // Level 2 stays untouched.
    expect(again.mastery["l2-1"]).toBeUndefined();
  });

  it("skips mastered lessons when suggesting the next lesson", () => {
    const state = applyAssessmentResults(
      createDefaultProgress(),
      [
        { topicId: "l1-1", level: "mastered", correct: 1, total: 1 },
        { topicId: "l1-2", level: "mastered", correct: 1, total: 1 },
      ],
      "test-out",
    );
    const result = completeLesson(state, "l1-3");
    expect(result.state.currentLessonId).toBe("l1-4");
  });
});

describe("Project rules", () => {
  it("saves project code without losing milestones and awards project XP once", () => {
    let state = setProjectCode(createDefaultProgress(), "greeting-card", "name = 'Ada'\n");
    state = toggleProjectMilestone(state, "greeting-card", "details");
    state = setProjectCode(state, "greeting-card", "name = 'Ada'\nhobby = 'coding'\n");
    expect(state.projects["greeting-card"]).toMatchObject({
      code: "name = 'Ada'\nhobby = 'coding'\n",
      milestones: ["details"],
    });
    state = toggleProjectMilestone(state, "greeting-card", "greeting");
    const done = completeProject(state, "greeting-card");
    expect(done.xpAwarded).toBe(30);
    expect(done.state.projects["greeting-card"]?.completedAt).toBeDefined();
    expect(done.state.projects["greeting-card"]?.code).toContain("hobby");
    expect(completeProject(done.state, "greeting-card").xpAwarded).toBe(0);
    expect(totalXp(done.state)).toBe(30);
    // Toggling a milestone off and editing code keeps completion.
    const edited = setProjectCode(
      toggleProjectMilestone(done.state, "greeting-card", "details"),
      "greeting-card",
      "changed",
    );
    expect(edited.projects["greeting-card"]?.milestones).toEqual(["greeting"]);
    expect(edited.projects["greeting-card"]?.completedAt).toBeDefined();
  });
});

describe("Storage migration, validation and failure handling", () => {
  it("migrates v1 users safely and keeps v1 graphite dark", () => {
    const v1Graphite = migrateProgress({
      schemaVersion: 1,
      theme: "graphite",
      completedLessons: { "l1-1": "2026-01-01T00:00:00.000Z" },
      dailyGoal: 20,
    });
    expect(v1Graphite).toMatchObject({ schemaVersion: 3, theme: "graphite-dark", dailyGoal: 20 });
    expect(v1Graphite.welcome?.completed).toBe(false);
    expect(v1Graphite.completedLessons["l1-1"]).toBe("2026-01-01T00:00:00.000Z");
    expect(v1Graphite.mastery).toEqual({});
    expect(v1Graphite.reviewItems).toEqual({});
    expect(v1Graphite.projects).toEqual({});
    expect(migrateProgress({ schemaVersion: 1, theme: "light" }).theme).toBe("light");
    expect(migrateProgress({ theme: "graphite" }).theme).toBe("graphite-dark");
    expect(migrateProgress({ schemaVersion: 2, theme: "graphite" }).theme).toBe("graphite");
    expect(migrateProgress({ schemaVersion: 1, theme: "unknown" }).theme).toBe("graphite");
    expect(migrateProgress({ schemaVersion: 1 }).currentLessonId).toBe("l1-1");
  });

  it("clears legacy demo completions so returning learners must type demonstrations", () => {
    const migrated = migrateProgress({
      schemaVersion: 2,
      theme: "graphite",
      playgroundCode: 'print("Hello, Python!")\n',
      completedLessons: { "l1-1": "2026-01-01T00:00:00.000Z" },
      lessonProgress: {
        "l1-1": {
          stepIndex: 6,
          completedSteps: ["explain", "example", "example-2", "predict", "check", "try"],
        },
        "l1-2": { stepIndex: 1, completedSteps: ["example"] },
      },
    });
    expect(migrated.schemaVersion).toBe(3);
    expect(migrated.completedLessons["l1-1"]).toBe("2026-01-01T00:00:00.000Z");
    expect(migrated.lessonProgress["l1-1"]).toEqual({
      stepIndex: 0,
      completedSteps: ["explain", "predict", "check", "try"],
    });
    expect(migrated.lessonProgress["l1-2"]).toEqual({ stepIndex: 0, completedSteps: [] });
    expect(migrated.playgroundCode).toBe("");
    expect(
      migrateProgress({
        schemaVersion: 2,
        playgroundCode: 'print("my own playground code")',
      }).playgroundCode,
    ).toBe('print("my own playground code")');
  });

  it("sanitises malformed nested data instead of crashing or trusting it", () => {
    const messy = migrateProgress({
      schemaVersion: 2,
      theme: "forest",
      name: 42,
      dailyGoal: 999,
      completedLessons: { "l1-1": true, "l1-2": 123, "": "x" },
      lessonProgress: { "l1-1": { stepIndex: -3, completedSteps: ["a", "a", 5] }, "l1-2": "bad" },
      xpEvents: [
        {
          sourceId: "l1-1",
          kind: "lesson",
          amount: 20,
          timestamp: "2026-12-20T10:00:00.000Z",
          dateKey: "2026-12-20",
          id: "ok",
        },
        { sourceId: "l1-2", kind: "lesson", amount: -50, timestamp: "nope" },
        { sourceId: "", kind: "lesson", amount: 10 },
        { sourceId: "x", kind: "bogus", amount: 10 },
        "garbage",
      ],
      attempts: [
        {
          id: "a",
          questionId: "q1",
          lessonId: "l1-2",
          topic: "t",
          correct: false,
          timestamp: "2026-12-20T10:00:00.000Z",
          attemptNumber: 0,
          usedHint: "yes",
          selectedAnswer: 7,
        },
        { id: "b", questionId: "q2", lessonId: "l1-2", correct: "nope" },
        null,
      ],
      streak: {
        current: -5,
        longest: "x",
        freezes: 3.9,
        qualifiedDates: ["2026-12-20", "bad", "2026-12-20"],
      },
      mastery: {
        "l1-2": { level: "mastered", source: "alien", correct: 2.8, total: 2, updatedAt: "bad" },
        "l1-3": { level: "wizard" },
        "l1-4": "not an object",
      },
      placement: {
        recommendedLessonId: "l2-1",
        completedAt: "2026-12-20T10:00:00.000Z",
        topics: { "l1-1": { correct: 1, total: 2 }, "l1-2": "bad" },
      },
      reviewItems: {
        q1: {
          questionId: "q1",
          lessonId: "l1-2",
          topic: "t",
          dueDate: "2026-12-25",
          intervalDays: 0,
          lastResult: "weird",
          lapses: 99,
          updatedAt: "bad",
        },
        q2: { questionId: "q2", lessonId: "l1-2", dueDate: "not-a-date" },
      },
      projects: {
        "greeting-card": {
          code: 7,
          milestones: ["a", 3, "a"],
          completedAt: "2026-12-20T10:00:00.000Z",
          updatedAt: 5,
        },
      },
      playgroundCode: 99,
    });
    expect(messy.name).toBe("");
    expect(messy.dailyGoal).toBe(50);
    expect(Object.keys(messy.completedLessons)).toEqual(["l1-1"]);
    expect(messy.lessonProgress["l1-1"]).toEqual({ stepIndex: 0, completedSteps: ["a"] });
    expect(messy.lessonProgress["l1-2"]).toBeUndefined();
    expect(messy.xpEvents).toHaveLength(1);
    expect(messy.xpEvents[0]).toMatchObject({ id: "ok", amount: 20 });
    expect(messy.attempts).toHaveLength(1);
    expect(messy.attempts[0]).toMatchObject({
      questionId: "q1",
      correct: false,
      attemptNumber: 1,
      usedHint: false,
    });
    expect(messy.attempts[0]?.selectedAnswer).toBeUndefined();
    expect(messy.streak).toMatchObject({ current: 0, longest: 0, freezes: 3 });
    expect(messy.streak.qualifiedDates).toEqual(["2026-12-20"]);
    expect(messy.mastery["l1-2"]).toMatchObject({
      level: "mastered",
      source: "practice",
      correct: 2,
      total: 2,
    });
    expect(messy.mastery["l1-3"]).toBeUndefined();
    expect(messy.mastery["l1-4"]).toBeUndefined();
    expect(messy.placement).toMatchObject({
      recommendedLessonId: "l2-1",
      topics: { "l1-1": { correct: 1, total: 2 } },
    });
    expect(messy.placement?.topics["l1-2"]).toBeUndefined();
    expect(messy.reviewItems["q1"]).toMatchObject({
      intervalDays: 1,
      lastResult: "correct",
      lapses: 99,
    });
    expect(messy.reviewItems["q2"]).toBeUndefined();
    expect(messy.projects["greeting-card"]).toMatchObject({ code: "", milestones: ["a", "a"] });
    expect(messy.projects["greeting-card"]?.completedAt).toBe("2026-12-20T10:00:00.000Z");
    expect(typeof messy.playgroundCode).toBe("string");
  });

  it("loads corrupt storage into a fresh profile and backs up the unreadable payload", () => {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, "{ broken json");
    const repo = new LocalProgressRepository();
    const loaded = repo.load();
    expect(loaded.schemaVersion).toBe(3);
    expect(loaded.theme).toBe("graphite");
    expect(repo.lastLoadError).toBeTruthy();
    expect(window.localStorage.getItem(PROGRESS_BACKUP_KEY)).toBe("{ broken json");
  });

  it("falls back when saved JSON has an unsupported newer schema and blocks import with a clear message", () => {
    window.localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ schemaVersion: 99, theme: "graphite" }),
    );
    const repo = new LocalProgressRepository();
    expect(repo.load().schemaVersion).toBe(3);
    expect(repo.lastLoadError).toContain("newer version");
    expect(() => repo.import(JSON.stringify({ schemaVersion: 99 }))).toThrow("newer version");
    expect(() => repo.import("not json")).toThrow();
  });

  it("reports save failures instead of pretending progress was saved", () => {
    const repo = new LocalProgressRepository();
    const setItem = vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
      throw new DOMException("QuotaExceededError");
    });
    expect(repo.save(createDefaultProgress())).toBe(false);
    expect(repo.lastSaveError).toContain("could not be saved");
    setItem.mockRestore();
    expect(repo.save(createDefaultProgress())).toBe(true);
    expect(repo.lastSaveError).toBeUndefined();
  });
});
