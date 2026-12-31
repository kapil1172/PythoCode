export const THEMES = [
  { id: "graphite", label: "Graphite", dark: false },
  { id: "graphite-dark", label: "Graphite Dark", dark: true },
  { id: "light", label: "Daylight", dark: false },
  { id: "dark", label: "Midnight", dark: true },
  { id: "forest", label: "Forest", dark: false },
  { id: "lavender", label: "Lavender", dark: false },
] as const;
export type Theme = (typeof THEMES)[number]["id"];
export const DEFAULT_THEME: Theme = "graphite";
export function isTheme(value: unknown): value is Theme {
  return THEMES.some((theme) => theme.id === value);
}
export function isDarkTheme(value: Theme): boolean {
  return THEMES.some((theme) => theme.id === value && theme.dark);
}
/** Quick light/dark toggle keeps the active theme family when one exists. */
export function pairedTheme(theme: Theme): Theme {
  switch (theme) {
    case "graphite":
      return "graphite-dark";
    case "graphite-dark":
      return "graphite";
    case "light":
      return "dark";
    case "dark":
      return "light";
    case "forest":
      return "graphite-dark";
    case "lavender":
      return "dark";
  }
}
export type DailyGoal = 20 | 50 | 100;
export type Course = "python" | "csharp";

export interface LessonProgress {
  stepIndex: number;
  completedSteps: string[];
}

export interface XpEvent {
  id: string;
  sourceId: string;
  kind: "lesson" | "question" | "chapter" | "project";
  amount: number;
  timestamp: string;
  dateKey: string;
}

export interface QuestionAttempt {
  id: string;
  questionId: string;
  lessonId: string;
  topic: string;
  topicId?: string;
  correct: boolean;
  timestamp: string;
  attemptNumber: number;
  usedHint: boolean;
  selectedAnswer?: string;
  correctAnswer?: string;
}

export interface StreakState {
  current: number;
  longest: number;
  freezes: number;
  qualifiedDates: string[];
}

export type MasteryLevel = "mastered" | "partial" | "weak";
export type MasterySource = "placement" | "test-out" | "practice";

export interface TopicMastery {
  topicId: string;
  level: MasteryLevel;
  correct: number;
  total: number;
  source: MasterySource;
  updatedAt: string;
}

export interface PlacementResult {
  completedAt: string;
  recommendedLessonId: string;
  topics: Record<string, { correct: number; total: number }>;
}

export interface ReviewItem {
  questionId: string;
  lessonId: string;
  topic: string;
  topicId: string;
  dueDate: string;
  intervalDays: number;
  lastResult: "correct" | "incorrect";
  lapses: number;
  updatedAt: string;
}

export interface ProjectProgress {
  code: string;
  completedAt?: string;
  updatedAt: string;
  milestones: string[];
}

export interface WelcomeState {
  completed: boolean;
  motivation: string;
  experience: string;
}

export interface ProgressState {
  schemaVersion: number;
  name: string;
  theme: Theme;
  course: Course;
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
  welcome?: WelcomeState;
  mastery: Record<string, TopicMastery>;
  placement?: PlacementResult;
  reviewItems: Record<string, ReviewItem>;
  projects: Record<string, ProjectProgress>;
}

export interface QuestionResultInput {
  questionId: string;
  lessonId: string;
  topic: string;
  topicId?: string;
  correct: boolean;
  attemptNumber: number;
  usedHint: boolean;
  selectedAnswer?: string;
  correctAnswer?: string;
  timestamp?: Date;
}
