export const THEMES = [
  { id: "light", label: "Daylight", dark: false },
  { id: "dark", label: "Midnight", dark: true },
  { id: "forest", label: "Forest", dark: false },
  { id: "lavender", label: "Lavender", dark: false },
  { id: "graphite", label: "Graphite", dark: true },
] as const;
export type Theme = (typeof THEMES)[number]["id"];
export function isTheme(value: unknown): value is Theme {
  return THEMES.some((theme) => theme.id === value);
}
export function isDarkTheme(value: Theme): boolean {
  return THEMES.some((theme) => theme.id === value && theme.dark);
}
export type DailyGoal = 20 | 50 | 100;

export interface LessonProgress {
  stepIndex: number;
  completedSteps: string[];
}

export interface XpEvent {
  id: string;
  sourceId: string;
  kind: "lesson" | "question" | "chapter";
  amount: number;
  timestamp: string;
  dateKey: string;
}

export interface QuestionAttempt {
  id: string;
  questionId: string;
  lessonId: string;
  topic: string;
  correct: boolean;
  timestamp: string;
  attemptNumber: number;
  usedHint: boolean;
}

export interface StreakState {
  current: number;
  longest: number;
  freezes: number;
  qualifiedDates: string[];
}

export interface ProgressState {
  schemaVersion: number;
  name: string;
  theme: Theme;
  dailyGoal: DailyGoal;
  completedLessons: Record<string, string>;
  lessonProgress: Record<string, LessonProgress>;
  currentLessonId: string;
  xpEvents: XpEvent[];
  attempts: QuestionAttempt[];
  streak: StreakState;
  achievements: string[];
  reviewQueue: string[];
  playgroundCode: string;
  welcome?: { completed: boolean; motivation: string; experience: string };
}

export interface QuestionResultInput {
  questionId: string;
  lessonId: string;
  topic: string;
  correct: boolean;
  attemptNumber: number;
  usedHint: boolean;
  timestamp?: Date;
}
