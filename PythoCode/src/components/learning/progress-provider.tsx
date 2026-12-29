import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  applyQuestionResult,
  completeLesson as completeLessonRules,
  createDefaultProgress,
  markStepComplete as markStepRules,
  setLessonPosition,
} from "@/lib/progress/rules";
import { isDarkTheme } from "@/lib/progress/types";
import type { ProgressState, QuestionResultInput, Theme } from "@/lib/progress/types";
import { progressRepository } from "@/lib/storage/progress-repository";

interface ProgressContextValue {
  state: ProgressState;
  loaded: boolean;
  setName(name: string): void;
  finishWelcome(motivation: string, experience: string, dailyGoal: 20 | 50 | 100): void;
  setTheme(theme: Theme): void;
  setDailyGoal(goal: 20 | 50 | 100): void;
  setPlaygroundCode(code: string): void;
  setPosition(lessonId: string, stepIndex: number): void;
  markStep(lessonId: string, stepId: string): void;
  recordQuestion(input: QuestionResultInput): number;
  completeLesson(lessonId: string): { xpAwarded: number; chapterXpAwarded: number };
  importProgress(serialized: string): void;
  resetProgress(): void;
  exportProgress(): string;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(() => createDefaultProgress());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = progressRepository.load();
    setState(saved);
    setLoaded(true);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkTheme(state.theme));
    document.documentElement.dataset["theme"] = state.theme;
    document.documentElement.style.colorScheme = isDarkTheme(state.theme) ? "dark" : "light";
    if (loaded) progressRepository.save(state);
  }, [loaded, state]);

  const setPositionAction = useCallback((lessonId: string, stepIndex: number) => {
    setState((previous) => setLessonPosition(previous, lessonId, stepIndex));
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      state,
      loaded,
      setName: (name) => setState((previous) => ({ ...previous, name })),
      finishWelcome: (motivation, experience, dailyGoal) => setState((previous) => ({ ...previous, dailyGoal, welcome: { completed: true, motivation, experience } })),
      setTheme: (theme) => setState((previous) => ({ ...previous, theme })),
      setDailyGoal: (dailyGoal) => setState((previous) => ({ ...previous, dailyGoal })),
      setPlaygroundCode: (playgroundCode) => setState((previous) => ({ ...previous, playgroundCode })),
      setPosition: setPositionAction,
      markStep: (lessonId, stepId) => setState((previous) => markStepRules(previous, lessonId, stepId)),
      recordQuestion: (input) => {
        const result = applyQuestionResult(state, input);
        setState(result.state);
        return result.xpAwarded;
      },
      completeLesson: (lessonId) => {
        const result = completeLessonRules(state, lessonId);
        setState(result.state);
        return { xpAwarded: result.xpAwarded, chapterXpAwarded: result.chapterXpAwarded };
      },
      importProgress: (serialized) => {
        const imported = progressRepository.import(serialized);
        setState(imported);
        toast.success("Progress imported", { description: "Your saved learning data is now active." });
      },
      resetProgress: () => {
        progressRepository.reset();
        setState(createDefaultProgress(state.theme));
        toast.success("Progress reset", { description: "Your learning data has been cleared on this device." });
      },
      exportProgress: () => progressRepository.export(state),
    }),
    [loaded, setPositionAction, state],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error("useProgress must be used inside ProgressProvider");
  return context;
}
