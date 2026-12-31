import {
  createDefaultProgress,
  isCourse,
  isDailyGoal,
  isValidDateKey,
  localDateKey,
  SCHEMA_VERSION,
} from "@/lib/progress/rules";
import { DEFAULT_THEME, isTheme } from "@/lib/progress/types";
import type {
  LessonProgress,
  MasteryLevel,
  MasterySource,
  PlacementResult,
  ProgressState,
  ProjectProgress,
  QuestionAttempt,
  ReviewItem,
  StreakState,
  Theme,
  TopicMastery,
  WelcomeState,
  XpEvent,
} from "@/lib/progress/types";

export const PROGRESS_STORAGE_KEY = "pypath.progress";
export const PROGRESS_BACKUP_KEY = "pypath.progress.corrupt";

export interface ProgressRepository {
  load(): ProgressState;
  save(state: ProgressState): boolean;
  export(state: ProgressState): string;
  import(serialized: string): ProgressState;
  reset(): void;
  lastLoadError: string | undefined;
  lastSaveError: string | undefined;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNonNegativeInt(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : fallback;
}

function isValidIso(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

function toIso(value: unknown, fallback: Date): string {
  return isValidIso(value) ? new Date(value).toISOString() : fallback.toISOString();
}

function sanitizeCompletedLessons(value: unknown): Record<string, string> {
  if (!isRecord(value)) return {};
  const result: Record<string, string> = {};
  for (const [lessonId, completedAt] of Object.entries(value)) {
    if (!lessonId) continue;
    if (typeof completedAt === "string") result[lessonId] = completedAt;
    else if (completedAt === true) result[lessonId] = new Date(0).toISOString();
  }
  return result;
}

function sanitizeLessonProgress(value: unknown): Record<string, LessonProgress> {
  if (!isRecord(value)) return {};
  const result: Record<string, LessonProgress> = {};
  for (const [lessonId, entry] of Object.entries(value)) {
    if (!lessonId || !isRecord(entry)) continue;
    const { completedSteps: rawSteps, stepIndex } = entry;
    const completedSteps = Array.isArray(rawSteps)
      ? [...new Set(rawSteps.filter((step): step is string => typeof step === "string"))]
      : [];
    result[lessonId] = { stepIndex: asNonNegativeInt(stepIndex, 0), completedSteps };
  }
  return result;
}

const XP_KINDS: XpEvent["kind"][] = ["lesson", "question", "chapter", "project"];

function sanitizeXpEvents(value: unknown): XpEvent[] {
  if (!Array.isArray(value)) return [];
  const result: XpEvent[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    const {
      sourceId: rawSourceId,
      amount: rawAmount,
      kind: rawKind,
      timestamp,
      dateKey: rawDateKey,
      id,
    } = item;
    const sourceId = asString(rawSourceId);
    const amount =
      typeof rawAmount === "number" && Number.isFinite(rawAmount) && rawAmount > 0
        ? Math.round(rawAmount)
        : 0;
    const kind = XP_KINDS.find((candidate) => candidate === rawKind);
    if (!sourceId || amount <= 0 || !kind) continue;
    const parsed = isValidIso(timestamp) ? new Date(timestamp) : new Date();
    const dateKey =
      typeof rawDateKey === "string" && isValidDateKey(rawDateKey)
        ? rawDateKey
        : localDateKey(parsed);
    result.push({
      id: asString(id) || `${sourceId}-${parsed.getTime()}`,
      sourceId,
      kind,
      amount,
      timestamp: parsed.toISOString(),
      dateKey,
    });
  }
  return result;
}

function sanitizeAttempts(value: unknown): QuestionAttempt[] {
  if (!Array.isArray(value)) return [];
  const result: QuestionAttempt[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    const {
      questionId: rawQuestionId,
      lessonId: rawLessonId,
      correct,
      timestamp: rawTimestamp,
      id,
      topic: rawTopic,
      topicId,
      attemptNumber,
      usedHint,
      selectedAnswer,
      correctAnswer,
    } = item;
    const questionId = asString(rawQuestionId);
    const lessonId = asString(rawLessonId);
    if (!questionId || !lessonId || typeof correct !== "boolean") continue;
    const timestamp = toIso(rawTimestamp, new Date());
    result.push({
      id: asString(id) || `${questionId}-${timestamp}`,
      questionId,
      lessonId,
      topic: asString(rawTopic),
      ...(typeof topicId === "string" ? { topicId } : {}),
      correct,
      timestamp,
      attemptNumber: Math.max(1, asNonNegativeInt(attemptNumber, 1)),
      usedHint: usedHint === true,
      ...(typeof selectedAnswer === "string" ? { selectedAnswer } : {}),
      ...(typeof correctAnswer === "string" ? { correctAnswer } : {}),
    });
  }
  return result;
}

function sanitizeStreak(value: unknown, fallback: StreakState): StreakState {
  if (!isRecord(value)) return fallback;
  const { qualifiedDates: rawDates, current, longest, freezes } = value;
  const qualifiedDates = Array.isArray(rawDates)
    ? [
        ...new Set(
          rawDates.filter((key): key is string => typeof key === "string" && isValidDateKey(key)),
        ),
      ]
    : fallback.qualifiedDates;
  return {
    current: asNonNegativeInt(current, fallback.current),
    longest: asNonNegativeInt(longest, fallback.longest),
    freezes: asNonNegativeInt(freezes, fallback.freezes),
    qualifiedDates,
  };
}

function sanitizeWelcome(value: unknown): WelcomeState {
  if (!isRecord(value)) return { completed: false, motivation: "", experience: "" };
  const { completed, motivation, experience } = value;
  return {
    completed: completed === true,
    motivation: asString(motivation),
    experience: asString(experience),
  };
}

const MASTERY_LEVELS: MasteryLevel[] = ["mastered", "partial", "weak"];
const MASTERY_SOURCES: MasterySource[] = ["placement", "test-out", "practice"];

function sanitizeMastery(value: unknown): Record<string, TopicMastery> {
  if (!isRecord(value)) return {};
  const result: Record<string, TopicMastery> = {};
  for (const [topicId, entry] of Object.entries(value)) {
    if (!topicId || !isRecord(entry)) continue;
    const { level: rawLevel, source: rawSource, updatedAt, correct, total } = entry;
    const level = MASTERY_LEVELS.find((candidate) => candidate === rawLevel);
    if (!level) continue;
    const source = MASTERY_SOURCES.find((candidate) => candidate === rawSource) ?? "practice";
    result[topicId] = {
      topicId,
      level,
      correct: asNonNegativeInt(correct),
      total: asNonNegativeInt(total),
      source,
      updatedAt: toIso(updatedAt, new Date(0)),
    };
  }
  return result;
}

function sanitizeReviewItems(value: unknown): Record<string, ReviewItem> {
  if (!isRecord(value)) return {};
  const result: Record<string, ReviewItem> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (!isRecord(entry)) continue;
    const {
      questionId: rawQuestionId,
      lessonId,
      topic,
      topicId,
      dueDate: rawDueDate,
      intervalDays,
      lastResult,
      lapses,
      updatedAt,
    } = entry;
    const questionId = asString(rawQuestionId, key);
    const dueDate = asString(rawDueDate);
    if (!questionId || !isValidDateKey(dueDate)) continue;
    result[questionId] = {
      questionId,
      lessonId: asString(lessonId),
      topic: asString(topic),
      topicId: asString(topicId, asString(lessonId)),
      dueDate,
      intervalDays: Math.max(1, asNonNegativeInt(intervalDays, 1)),
      lastResult: lastResult === "incorrect" ? "incorrect" : "correct",
      lapses: asNonNegativeInt(lapses),
      updatedAt: toIso(updatedAt, new Date()),
    };
  }
  return result;
}

function sanitizeProjects(value: unknown): Record<string, ProjectProgress> {
  if (!isRecord(value)) return {};
  const result: Record<string, ProjectProgress> = {};
  for (const [projectId, entry] of Object.entries(value)) {
    if (!projectId || !isRecord(entry)) continue;
    const { code, completedAt, updatedAt, milestones } = entry;
    result[projectId] = {
      code: asString(code),
      ...(isValidIso(completedAt) ? { completedAt: new Date(completedAt).toISOString() } : {}),
      updatedAt: toIso(updatedAt, new Date()),
      milestones: Array.isArray(milestones)
        ? milestones.filter((id): id is string => typeof id === "string")
        : [],
    };
  }
  return result;
}

function sanitizePlacement(value: unknown): PlacementResult | undefined {
  if (!isRecord(value)) return undefined;
  const { recommendedLessonId: rawLessonId, completedAt, topics: rawTopics } = value;
  const recommendedLessonId = asString(rawLessonId);
  if (!recommendedLessonId) return undefined;
  const topics: PlacementResult["topics"] = {};
  if (isRecord(rawTopics)) {
    for (const [topicId, entry] of Object.entries(rawTopics)) {
      if (!isRecord(entry)) continue;
      topics[topicId] = {
        correct: asNonNegativeInt(entry["correct"]),
        total: asNonNegativeInt(entry["total"]),
      };
    }
  }
  return {
    completedAt: toIso(completedAt, new Date()),
    recommendedLessonId,
    topics,
  };
}

function migrate(value: unknown): ProgressState {
  if (!isRecord(value)) throw new Error("Progress data is not an object.");
  const raw = value;
  const { schemaVersion: rawVersionValue, theme: rawThemeValue } = raw;
  const rawVersion =
    typeof rawVersionValue === "number" && Number.isFinite(rawVersionValue) ? rawVersionValue : 1;
  if (rawVersion > SCHEMA_VERSION) {
    throw new Error("This progress file was made by a newer version of the app.");
  }
  const rawTheme = isTheme(rawThemeValue) ? rawThemeValue : undefined;
  // v1 stored "graphite" as a dark palette. Keep returning users in the same dark look.
  const theme: Theme =
    rawVersion < 2 && rawTheme === "graphite" ? "graphite-dark" : (rawTheme ?? DEFAULT_THEME);
  const fallback = createDefaultProgress(theme);
  const {
    name,
    course,
    dailyGoal,
    completedLessons,
    lessonProgress,
    currentLessonId,
    xpEvents,
    attempts,
    streak,
    achievements,
    reviewQueue,
    playgroundCode,
    welcome,
    mastery,
    placement,
    reviewItems,
    projects,
  } = raw;
  const sanitizedPlacement = sanitizePlacement(placement);
  const sanitizedLessonProgress = sanitizeLessonProgress(lessonProgress);
  const LEGACY_PLAYGROUND_DEFAULT = 'print("Hello, Python!")\n';
  // v3 makes typed demonstrations mandatory. Legacy Continue clicks marked the prefilled
  // demos complete, so clear those marks and restart affected lessons at their first step.
  const legacyDemoIds = new Set(["example", "example-2"]);
  const lessonProgressV3 =
    rawVersion < 3
      ? Object.fromEntries(
          Object.entries(sanitizedLessonProgress).map(([lessonId, entry]) => {
            const hadLegacyDemo = entry.completedSteps.some((stepId) => legacyDemoIds.has(stepId));
            return [
              lessonId,
              {
                stepIndex: hadLegacyDemo ? 0 : entry.stepIndex,
                completedSteps: entry.completedSteps.filter((stepId) => !legacyDemoIds.has(stepId)),
              },
            ];
          }),
        )
      : sanitizedLessonProgress;
  return {
    schemaVersion: SCHEMA_VERSION,
    name: asString(name).slice(0, 80),
    theme,
    course: isCourse(course) ? course : fallback.course,
    dailyGoal:
      typeof dailyGoal === "number" && isDailyGoal(dailyGoal) ? dailyGoal : fallback.dailyGoal,
    completedLessons: sanitizeCompletedLessons(completedLessons),
    lessonProgress: lessonProgressV3,
    currentLessonId: asString(currentLessonId) || fallback.currentLessonId,
    xpEvents: sanitizeXpEvents(xpEvents),
    attempts: sanitizeAttempts(attempts),
    streak: sanitizeStreak(streak, fallback.streak),
    achievements: Array.isArray(achievements)
      ? achievements.filter((id): id is string => typeof id === "string")
      : [],
    reviewQueue: Array.isArray(reviewQueue)
      ? reviewQueue.filter((id): id is string => typeof id === "string")
      : [],
    playgroundCode:
      typeof playgroundCode === "string"
        ? rawVersion < 3 && playgroundCode === LEGACY_PLAYGROUND_DEFAULT
          ? ""
          : playgroundCode.slice(0, 200_000)
        : fallback.playgroundCode,
    welcome: sanitizeWelcome(welcome),
    mastery: sanitizeMastery(mastery),
    ...(sanitizedPlacement ? { placement: sanitizedPlacement } : {}),
    reviewItems: sanitizeReviewItems(reviewItems),
    projects: sanitizeProjects(projects),
  };
}

function safeStorage(): Storage | undefined {
  try {
    if (typeof window === "undefined") return undefined;
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export class LocalProgressRepository implements ProgressRepository {
  lastLoadError: string | undefined;
  lastSaveError: string | undefined;

  load(): ProgressState {
    this.lastLoadError = undefined;
    const storage = safeStorage();
    let stored: string | null = null;
    try {
      stored = storage?.getItem(PROGRESS_STORAGE_KEY) ?? null;
    } catch {
      this.lastLoadError =
        "Your browser blocked access to saved progress, so this session starts fresh.";
      return createDefaultProgress();
    }
    if (!stored) return createDefaultProgress();
    try {
      return migrate(JSON.parse(stored) as unknown);
    } catch (error) {
      // Keep the unreadable payload instead of destroying it, then start clean.
      try {
        storage?.setItem(PROGRESS_BACKUP_KEY, stored);
      } catch {
        // Ignore backup failures; reporting the recovery is what matters.
      }
      this.lastLoadError =
        error instanceof Error
          ? `Saved progress could not be read (${error.message}). A backup was kept and a fresh profile was started.`
          : "Saved progress could not be read. A backup was kept and a fresh profile was started.";
      return createDefaultProgress();
    }
  }

  save(state: ProgressState): boolean {
    this.lastSaveError = undefined;
    const storage = safeStorage();
    if (!storage) {
      this.lastSaveError =
        "This browser does not allow local storage, so progress cannot be saved.";
      return false;
    }
    try {
      storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      this.lastSaveError =
        "Progress could not be saved on this device. Storage may be full or blocked.";
      return false;
    }
  }

  export(state: ProgressState): string {
    return JSON.stringify(state, null, 2);
  }

  import(serialized: string): ProgressState {
    try {
      return migrate(JSON.parse(serialized) as unknown);
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "This progress file could not be read.",
      );
    }
  }

  reset(): void {
    try {
      safeStorage()?.removeItem(PROGRESS_STORAGE_KEY);
    } catch {
      // Nothing else to clear.
    }
  }
}

export const progressRepository = new LocalProgressRepository();
export { migrate as migrateProgress };
