import { AUTHORED_LESSONS, LEVELS, getNextAuthoredLesson } from "@/data/curriculum";
import type { DailyGoal, ProgressState, QuestionResultInput, StreakState, Theme, XpEvent } from "./types";

export const SCHEMA_VERSION = 1;
export const DEFAULT_PLAYGROUND_CODE = 'print("Hello, Python!")\n';

export function createDefaultProgress(theme: Theme = "light"): ProgressState {
  return {
    schemaVersion: SCHEMA_VERSION,
    name: "",
    theme,
    dailyGoal: 50,
    completedLessons: {},
    lessonProgress: {},
    currentLessonId: "l1-1",
    xpEvents: [],
    attempts: [],
    streak: { current: 0, longest: 0, freezes: 0, qualifiedDates: [] },
    achievements: [],
    reviewQueue: [],
    playgroundCode: DEFAULT_PLAYGROUND_CODE,
    welcome: { completed: false, motivation: "", experience: "" },
  };
}

export function localDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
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
  const dates = [...new Set(qualifiedDates)].filter((key) => key <= todayKey).sort();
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
  if (xpForDate({ ...state, xpEvents }, event.dateKey) >= state.dailyGoal && !qualifiedDates.includes(event.dateKey)) {
    qualifiedDates.push(event.dateKey);
  }
  return { ...state, xpEvents, streak: calculateStreak(qualifiedDates) };
}

export function questionXpForResult(state: ProgressState, input: QuestionResultInput): number {
  if (!input.correct) return 0;
  const timestamp = input.timestamp ?? new Date();
  const dateKey = localDateKey(timestamp);
  const alreadyAwardedToday = state.xpEvents.some(
    (event) => event.sourceId === input.questionId && event.dateKey === dateKey && event.amount > 0,
  );
  if (alreadyAwardedToday) return 0;
  return input.attemptNumber === 1 && !input.usedHint ? 5 : 2;
}

export function applyQuestionResult(
  state: ProgressState,
  input: QuestionResultInput,
): { state: ProgressState; xpAwarded: number } {
  const timestamp = input.timestamp ?? new Date();
  const attempt = {
    id: `${input.questionId}-${timestamp.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    questionId: input.questionId,
    lessonId: input.lessonId,
    topic: input.topic,
    correct: input.correct,
    timestamp: timestamp.toISOString(),
    attemptNumber: input.attemptNumber,
    usedHint: input.usedHint,
  };
  const xpAwarded = questionXpForResult(state, input);
  let next: ProgressState = { ...state, attempts: [...state.attempts, attempt] };
  if (xpAwarded > 0) next = withXpEvent(next, makeXpEvent(input.questionId, "question", xpAwarded, timestamp));
  return { state: next, xpAwarded };
}

export function markStepComplete(state: ProgressState, lessonId: string, stepId: string): ProgressState {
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

export function setLessonPosition(state: ProgressState, lessonId: string, stepIndex: number): ProgressState {
  const existing = state.lessonProgress[lessonId] ?? { stepIndex: 0, completedSteps: [] };
  return {
    ...state,
    currentLessonId: lessonId,
    lessonProgress: { ...state.lessonProgress, [lessonId]: { ...existing, stepIndex } },
  };
}

export function completeLesson(
  state: ProgressState,
  lessonId: string,
  timestamp = new Date(),
): { state: ProgressState; xpAwarded: number; chapterXpAwarded: number } {
  if (state.completedLessons[lessonId]) return { state, xpAwarded: 0, chapterXpAwarded: 0 };
  const completedLessons = { ...state.completedLessons, [lessonId]: timestamp.toISOString() };
  let next: ProgressState = { ...state, completedLessons, currentLessonId: getNextAuthoredLesson(lessonId)?.id ?? lessonId };
  next = withXpEvent(next, makeXpEvent(lessonId, "lesson", 20, timestamp));
  let chapterXpAwarded = 0;
  const level = LEVELS.find((item) => item.lessons.some((lesson) => lesson.id === lessonId));
  if (level && level.lessons.every((lesson) => completedLessons[lesson.id])) {
    chapterXpAwarded = 50;
    next = withXpEvent(next, makeXpEvent(level.id, "chapter", 50, timestamp));
  }
  return { state: next, xpAwarded: 20, chapterXpAwarded };
}

export function completedChapterCount(state: ProgressState): number {
  return LEVELS.filter(
    (level) => level.lessons.length > 0 && level.lessons.every((lesson) => state.completedLessons[lesson.id]),
  ).length;
}

export function currentLessonFor(state: ProgressState) {
  return (
    AUTHORED_LESSONS.find((lesson) => lesson.id === state.currentLessonId && !state.completedLessons[lesson.id]) ??
    AUTHORED_LESSONS.find((lesson) => !state.completedLessons[lesson.id]) ??
    AUTHORED_LESSONS[AUTHORED_LESSONS.length - 1]!
  );
}

export function isDailyGoal(value: number): value is DailyGoal {
  return value === 20 || value === 50 || value === 100;
}
