import { AUTHORED_LESSONS, LEVELS, getLessonMeta, getNextAuthoredLesson } from "@/data/curriculum";
import { DEFAULT_THEME } from "./types";
import type {
  Course,
  DailyGoal,
  MasteryLevel,
  MasterySource,
  PlacementResult,
  ProgressState,
  ProjectProgress,
  QuestionAttempt,
  QuestionResultInput,
  ReviewItem,
  StreakState,
  Theme,
  TopicMastery,
  WelcomeState,
  XpEvent,
} from "./types";

export const SCHEMA_VERSION = 3;
export const DEFAULT_PLAYGROUND_CODE = "";
export const LESSON_XP = 20;
export const CHAPTER_XP = 50;
export const PROJECT_XP = 30;

export function createDefaultProgress(theme: Theme = DEFAULT_THEME): ProgressState {
  return {
    schemaVersion: SCHEMA_VERSION,
    name: "",
    theme,
    course: "python",
    dailyGoal: 50,
    completedLessons: {},
    lessonProgress: {},
    currentLessonId: AUTHORED_LESSONS[0]?.id ?? "l1-1",
    xpEvents: [],
    attempts: [],
    streak: { current: 0, longest: 0, freezes: 0, qualifiedDates: [] },
    achievements: [],
    reviewQueue: [],
    playgroundCode: DEFAULT_PLAYGROUND_CODE,
    welcome: { completed: false, motivation: "", experience: "" },
    mastery: {},
    reviewItems: {},
    projects: {},
  };
}

export function localDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isValidDateKey(key: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(key) && localDateKey(dateFromKey(key)) === key;
}

function dateFromKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1, 12);
}

export function addDaysToKey(key: string, amount: number): string {
  const date = dateFromKey(key);
  date.setDate(date.getDate() + amount);
  return localDateKey(date);
}

export function daysBetween(startKey: string, endKey: string): number {
  return Math.round((dateFromKey(endKey).getTime() - dateFromKey(startKey).getTime()) / 86_400_000);
}

/**
 * Recalculate a streak from days that met the goal. A freeze preserves the
 * streak across one missed day; the current day is never counted as missed.
 */
export function calculateStreak(qualifiedDates: string[], today = new Date()): StreakState {
  const todayKey = localDateKey(today);
  const dates = [...new Set(qualifiedDates)]
    .filter((key) => isValidDateKey(key) && key <= todayKey)
    .sort();
  let current = 0;
  let longest = 0;
  let freezes = 0;
  let previous: string | undefined;

  const coverMissedDays = (missed: number) => {
    for (let index = 0; index < missed; index += 1) {
      if (current === 0) break;
      if (freezes > 0) {
        freezes -= 1;
        current += 1;
      } else {
        current = 0;
      }
    }
  };

  for (const date of dates) {
    if (!previous) {
      current = 1;
    } else {
      const gap = daysBetween(previous, date);
      if (gap <= 0) continue;
      if (gap > 1) {
        coverMissedDays(gap - 1);
        current = current > 0 ? current + 1 : 1;
      } else {
        current += 1;
      }
    }
    longest = Math.max(longest, current);
    if (current > 0 && current % 7 === 0) freezes = Math.min(2, freezes + 1);
    previous = date;
  }

  if (previous) {
    const gap = daysBetween(previous, todayKey);
    if (gap > 1) coverMissedDays(gap - 1);
  }

  return { current, longest, freezes, qualifiedDates: dates };
}

export function xpForDate(state: ProgressState, dateKey: string): number {
  return state.xpEvents
    .filter((event) => event.dateKey === dateKey)
    .reduce((total, event) => total + event.amount, 0);
}

export function totalXp(state: ProgressState): number {
  return state.xpEvents.reduce((total, event) => total + event.amount, 0);
}

export function makeXpEvent(
  sourceId: string,
  kind: XpEvent["kind"],
  amount: number,
  timestamp = new Date(),
): XpEvent {
  return {
    id: `${sourceId}-${timestamp.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    sourceId,
    kind,
    amount,
    timestamp: timestamp.toISOString(),
    dateKey: localDateKey(timestamp),
  };
}

function withXpEvent(state: ProgressState, event: XpEvent): ProgressState {
  const xpEvents = [...state.xpEvents, event];
  const qualifiedDates = [...state.streak.qualifiedDates];
  if (
    xpForDate({ ...state, xpEvents }, event.dateKey) >= state.dailyGoal &&
    !qualifiedDates.includes(event.dateKey)
  ) {
    qualifiedDates.push(event.dateKey);
  }
  return { ...state, xpEvents, streak: calculateStreak(qualifiedDates) };
}

export function questionXpForResult(state: ProgressState, input: QuestionResultInput): number {
  if (!input.correct) return 0;
  const timestamp = input.timestamp ?? new Date();
  const dateKey = localDateKey(timestamp);
  const alreadyAwardedToday = state.xpEvents.some(
    (event) =>
      event.sourceId === input.questionId &&
      event.kind === "question" &&
      event.dateKey === dateKey &&
      event.amount > 0,
  );
  if (alreadyAwardedToday) return 0;
  return input.attemptNumber === 1 && !input.usedHint ? 5 : 2;
}

export function nextReviewItem(
  previous: ReviewItem | undefined,
  input: Pick<QuestionResultInput, "questionId" | "lessonId" | "topic" | "topicId" | "correct">,
  timestamp: Date,
): ReviewItem {
  const today = localDateKey(timestamp);
  let intervalDays: number;
  if (!input.correct) {
    intervalDays = 1;
  } else if (previous && previous.lastResult === "correct") {
    intervalDays = Math.min(60, Math.max(3, previous.intervalDays * 2));
  } else {
    intervalDays = 3;
  }
  return {
    questionId: input.questionId,
    lessonId: input.lessonId,
    topic: input.topic,
    topicId: input.topicId ?? input.lessonId,
    dueDate: addDaysToKey(today, intervalDays),
    intervalDays,
    lastResult: input.correct ? "correct" : "incorrect",
    lapses: (previous?.lapses ?? 0) + (input.correct ? 0 : 1),
    updatedAt: timestamp.toISOString(),
  };
}

function derivePracticeMastery(
  existing: TopicMastery | undefined,
  topicId: string,
  attempts: QuestionAttempt[],
  timestamp: Date,
): TopicMastery {
  const latest = new Map<string, boolean>();
  for (const attempt of attempts) {
    if (attempt.topicId === topicId) latest.set(attempt.questionId, attempt.correct);
  }
  const total = latest.size;
  const correct = [...latest.values()].filter(Boolean).length;
  // A proven placement/test-out mastery is never downgraded by practice evidence.
  if (existing?.level === "mastered") return existing;
  // One lucky answer is not mastery; a topic is proven by getting every answered question right (at least three).
  const level: MasteryLevel =
    total === 0 || correct === 0
      ? "weak"
      : total >= 3 && correct === total
        ? "mastered"
        : "partial";
  return { topicId, level, correct, total, source: "practice", updatedAt: timestamp.toISOString() };
}

export function applyQuestionResult(
  state: ProgressState,
  input: QuestionResultInput,
): { state: ProgressState; xpAwarded: number } {
  const timestamp = input.timestamp ?? new Date();
  const topicId = input.topicId ?? input.lessonId;
  const attempt: QuestionAttempt = {
    id: `${input.questionId}-${timestamp.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    questionId: input.questionId,
    lessonId: input.lessonId,
    topic: input.topic,
    topicId,
    correct: input.correct,
    timestamp: timestamp.toISOString(),
    attemptNumber: input.attemptNumber,
    usedHint: input.usedHint,
    ...(input.selectedAnswer !== undefined ? { selectedAnswer: input.selectedAnswer } : {}),
    ...(input.correctAnswer !== undefined ? { correctAnswer: input.correctAnswer } : {}),
  };
  const xpAwarded = questionXpForResult(state, input);
  let next: ProgressState = { ...state, attempts: [...state.attempts, attempt] };
  next = {
    ...next,
    reviewItems: {
      ...next.reviewItems,
      [input.questionId]: nextReviewItem(next.reviewItems[input.questionId], input, timestamp),
    },
    mastery: {
      ...next.mastery,
      [topicId]: derivePracticeMastery(next.mastery[topicId], topicId, next.attempts, timestamp),
    },
  };
  if (xpAwarded > 0)
    next = withXpEvent(next, makeXpEvent(input.questionId, "question", xpAwarded, timestamp));
  // Practice mastery can finish a level too, so award any chapter XP it unlocks.
  if (next.mastery[topicId]?.level === "mastered" && state.mastery[topicId]?.level !== "mastered") {
    next = withChapterAwards(next, timestamp);
  }
  return { state: next, xpAwarded };
}

export function markStepComplete(
  state: ProgressState,
  lessonId: string,
  stepId: string,
): ProgressState {
  const existing = state.lessonProgress[lessonId] ?? { stepIndex: 0, completedSteps: [] };
  if (existing.completedSteps.includes(stepId)) return state;
  return {
    ...state,
    lessonProgress: {
      ...state.lessonProgress,
      [lessonId]: { ...existing, completedSteps: [...existing.completedSteps, stepId] },
    },
  };
}

export function setLessonPosition(
  state: ProgressState,
  lessonId: string,
  stepIndex: number,
): ProgressState {
  const existing = state.lessonProgress[lessonId];
  // No-op updates must keep the same state object, or effects that save position re-trigger forever.
  if (state.currentLessonId === lessonId && existing?.stepIndex === stepIndex) return state;
  const entry = existing ?? { stepIndex: 0, completedSteps: [] };
  return {
    ...state,
    currentLessonId: lessonId,
    lessonProgress: { ...state.lessonProgress, [lessonId]: { ...entry, stepIndex } },
  };
}

export function restartLesson(state: ProgressState, lessonId: string): ProgressState {
  return {
    ...state,
    lessonProgress: { ...state.lessonProgress, [lessonId]: { stepIndex: 0, completedSteps: [] } },
  };
}

/** Marks lessons as completed after a skip-ahead test, without awarding lesson XP. */
export function skipLessons(state: ProgressState, lessonIds: string[]): ProgressState {
  const newIds = lessonIds.filter((id) => id && !state.completedLessons[id]);
  if (newIds.length === 0) return state;
  const timestamp = new Date().toISOString();
  const completedLessons = { ...state.completedLessons };
  for (const id of newIds) completedLessons[id] = timestamp;
  return { ...state, completedLessons };
}

export function isCourse(value: unknown): value is Course {
  return value === "python" || value === "csharp";
}

export function isLessonMastered(state: ProgressState, lessonId: string): boolean {
  return state.mastery[lessonId]?.level === "mastered";
}

/** A lesson counts as done when it was completed or its topic was proven mastered. */
export function isLessonDone(state: ProgressState, lessonId: string): boolean {
  return Boolean(state.completedLessons[lessonId]) || isLessonMastered(state, lessonId);
}

export function prerequisitesMet(state: ProgressState, lessonId: string): boolean {
  const meta = getLessonMeta(lessonId);
  if (!meta) return false;
  return meta.prerequisites.every((id) => isLessonDone(state, id));
}

function withChapterAwards(state: ProgressState, timestamp = new Date()): ProgressState {
  let next = state;
  for (const level of LEVELS) {
    if (level.lessons.length === 0) continue;
    const alreadyAwarded = next.xpEvents.some(
      (event) => event.sourceId === level.id && event.kind === "chapter",
    );
    if (alreadyAwarded) continue;
    if (level.lessons.every((lesson) => isLessonDone(next, lesson.id))) {
      next = withXpEvent(next, makeXpEvent(level.id, "chapter", CHAPTER_XP, timestamp));
    }
  }
  return next;
}

export function completeLesson(
  state: ProgressState,
  lessonId: string,
  timestamp = new Date(),
): { state: ProgressState; xpAwarded: number; chapterXpAwarded: number } {
  if (state.completedLessons[lessonId]) return { state, xpAwarded: 0, chapterXpAwarded: 0 };
  const beforeChapters = state.xpEvents.filter((event) => event.kind === "chapter").length;
  const completedLessons = { ...state.completedLessons, [lessonId]: timestamp.toISOString() };
  const nextLesson = getNextAuthoredLesson(lessonId);
  let next: ProgressState = {
    ...state,
    completedLessons,
    currentLessonId:
      nextLesson && !isLessonDone({ ...state, completedLessons }, nextLesson.id)
        ? nextLesson.id
        : currentLessonFor({ ...state, completedLessons }).id,
  };
  next = withXpEvent(next, makeXpEvent(lessonId, "lesson", LESSON_XP, timestamp));
  next = withChapterAwards(next, timestamp);
  const afterChapters = next.xpEvents.filter((event) => event.kind === "chapter").length;
  return {
    state: next,
    xpAwarded: LESSON_XP,
    chapterXpAwarded: Math.max(0, afterChapters - beforeChapters) * CHAPTER_XP,
  };
}

export interface AssessmentEntry {
  topicId: string;
  level: MasteryLevel;
  correct: number;
  total: number;
}

export function applyAssessmentResults(
  state: ProgressState,
  entries: AssessmentEntry[],
  source: MasterySource,
  placement?: PlacementResult,
  timestamp = new Date(),
): ProgressState {
  const mastery = { ...state.mastery };
  for (const entry of entries) {
    mastery[entry.topicId] = {
      topicId: entry.topicId,
      level: entry.level,
      correct: entry.correct,
      total: entry.total,
      source,
      updatedAt: timestamp.toISOString(),
    };
  }
  let next: ProgressState = { ...state, mastery };
  if (placement) {
    next = { ...next, placement, currentLessonId: placement.recommendedLessonId };
  }
  return withChapterAwards(next, timestamp);
}

export function completedChapterCount(state: ProgressState): number {
  return LEVELS.filter(
    (level) =>
      level.lessons.length > 0 && level.lessons.every((lesson) => isLessonDone(state, lesson.id)),
  ).length;
}

export function currentLessonFor(state: ProgressState) {
  return (
    AUTHORED_LESSONS.find(
      (lesson) => lesson.id === state.currentLessonId && !isLessonDone(state, lesson.id),
    ) ??
    AUTHORED_LESSONS.find((lesson) => !isLessonDone(state, lesson.id)) ??
    AUTHORED_LESSONS[AUTHORED_LESSONS.length - 1]!
  );
}

export function firstActiveLesson(state: ProgressState) {
  return (
    AUTHORED_LESSONS.find((lesson) => !isLessonDone(state, lesson.id)) ??
    AUTHORED_LESSONS[AUTHORED_LESSONS.length - 1]!
  );
}

export function setProjectCode(
  state: ProgressState,
  projectId: string,
  code: string,
  timestamp = new Date(),
): ProgressState {
  const existing = state.projects[projectId];
  const project: ProjectProgress = {
    code,
    ...(existing?.completedAt ? { completedAt: existing.completedAt } : {}),
    updatedAt: timestamp.toISOString(),
    milestones: existing?.milestones ?? [],
  };
  return { ...state, projects: { ...state.projects, [projectId]: project } };
}

export function toggleProjectMilestone(
  state: ProgressState,
  projectId: string,
  milestoneId: string,
  timestamp = new Date(),
): ProgressState {
  const existing = state.projects[projectId] ?? {
    code: "",
    updatedAt: timestamp.toISOString(),
    milestones: [],
  };
  const milestones = existing.milestones.includes(milestoneId)
    ? existing.milestones.filter((id) => id !== milestoneId)
    : [...existing.milestones, milestoneId];
  return {
    ...state,
    projects: {
      ...state.projects,
      [projectId]: { ...existing, milestones, updatedAt: timestamp.toISOString() },
    },
  };
}

export function completeProject(
  state: ProgressState,
  projectId: string,
  timestamp = new Date(),
): { state: ProgressState; xpAwarded: number } {
  const existing = state.projects[projectId];
  if (existing?.completedAt) return { state, xpAwarded: 0 };
  const project: ProjectProgress = {
    code: existing?.code ?? "",
    completedAt: timestamp.toISOString(),
    updatedAt: timestamp.toISOString(),
    milestones: existing?.milestones ?? [],
  };
  let next: ProgressState = { ...state, projects: { ...state.projects, [projectId]: project } };
  next = withXpEvent(next, makeXpEvent(projectId, "project", PROJECT_XP, timestamp));
  return { state: next, xpAwarded: PROJECT_XP };
}

export function isDailyGoal(value: number): value is DailyGoal {
  return value === 20 || value === 50 || value === 100;
}

export function parseWelcomeExperience(value: unknown): WelcomeState["experience"] {
  return typeof value === "string" ? value : "";
}
