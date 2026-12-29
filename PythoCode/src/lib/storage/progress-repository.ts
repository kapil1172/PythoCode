import { createDefaultProgress, isDailyGoal, SCHEMA_VERSION } from "@/lib/progress/rules";
import { isTheme } from "@/lib/progress/types";
import type { ProgressState, Theme } from "@/lib/progress/types";

export const PROGRESS_STORAGE_KEY = "pypath.progress";

export interface ProgressRepository {
  load(): ProgressState;
  save(state: ProgressState): void;
  export(state: ProgressState): string;
  import(serialized: string): ProgressState;
  reset(): void;
}

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function migrate(value: unknown): ProgressState {
  if (!value || typeof value !== "object") throw new Error("Progress data is not an object.");
  const raw = value as Partial<ProgressState> & { schemaVersion?: number };
  if (raw.schemaVersion !== undefined && raw.schemaVersion > SCHEMA_VERSION) {
    throw new Error("This progress file was made by a newer version of the app.");
  }
  const fallback = createDefaultProgress(isTheme(raw.theme) ? raw.theme : systemTheme());
  const dailyGoal = typeof raw.dailyGoal === "number" && isDailyGoal(raw.dailyGoal) ? raw.dailyGoal : fallback.dailyGoal;
  return {
    ...fallback,
    ...raw,
    schemaVersion: SCHEMA_VERSION,
    name: typeof raw.name === "string" ? raw.name : "",
    theme: isTheme(raw.theme) ? raw.theme : fallback.theme,
    dailyGoal,
    completedLessons: raw.completedLessons && typeof raw.completedLessons === "object" ? raw.completedLessons : {},
    lessonProgress: raw.lessonProgress && typeof raw.lessonProgress === "object" ? raw.lessonProgress : {},
    currentLessonId: typeof raw.currentLessonId === "string" ? raw.currentLessonId : "l1-1",
    xpEvents: Array.isArray(raw.xpEvents) ? raw.xpEvents : [],
    attempts: Array.isArray(raw.attempts) ? raw.attempts : [],
    streak: raw.streak && typeof raw.streak === "object" ? raw.streak : fallback.streak,
    achievements: Array.isArray(raw.achievements) ? raw.achievements : [],
    reviewQueue: Array.isArray(raw.reviewQueue) ? raw.reviewQueue : [],
    playgroundCode: typeof raw.playgroundCode === "string" ? raw.playgroundCode : fallback.playgroundCode,
    welcome: {
      completed: raw.welcome?.completed === true,
      motivation: typeof raw.welcome?.motivation === "string" ? raw.welcome.motivation : "",
      experience: typeof raw.welcome?.experience === "string" ? raw.welcome.experience : "",
    },
  };
}

export class LocalProgressRepository implements ProgressRepository {
  load(): ProgressState {
    const stored = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!stored) return createDefaultProgress(systemTheme());
    try {
      return migrate(JSON.parse(stored) as unknown);
    } catch {
      return createDefaultProgress(systemTheme());
    }
  }

  save(state: ProgressState): void {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
  }

  export(state: ProgressState): string {
    return JSON.stringify(state, null, 2);
  }

  import(serialized: string): ProgressState {
    try {
      return migrate(JSON.parse(serialized) as unknown);
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : "This progress file could not be read.");
    }
  }

  reset(): void {
    window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
  }
}

export const progressRepository = new LocalProgressRepository();
export { migrate as migrateProgress };
