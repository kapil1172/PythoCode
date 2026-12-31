import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import {
  applyAssessmentResults,
  applyQuestionResult,
  completeLesson as completeLessonRules,
  completeProject as completeProjectRules,
  createDefaultProgress,
  markStepComplete as markStepRules,
  restartLesson as restartLessonRules,
  setLessonPosition,
  setProjectCode as setProjectCodeRules,
  skipLessons as skipLessonsRules,
  toggleProjectMilestone as toggleProjectMilestoneRules,
  type AssessmentEntry,
} from "@/lib/progress/rules";
import { isDarkTheme } from "@/lib/progress/types";
import type {
  Course,
  MasterySource,
  PlacementResult,
  ProgressState,
  QuestionResultInput,
  Theme,
} from "@/lib/progress/types";
import { progressRepository } from "@/lib/storage/progress-repository";

interface ProgressContextValue {
  state: ProgressState;
  loaded: boolean;
  setName(name: string): void;
  finishWelcome(motivation: string, experience: string, dailyGoal: 20 | 50 | 100): void;
  setTheme(theme: Theme): void;
  setCourse(course: Course): void;
  skipLessons(lessonIds: string[]): void;
  setDailyGoal(goal: 20 | 50 | 100): void;
  setPlaygroundCode(code: string): void;
  setPosition(lessonId: string, stepIndex: number): void;
  markStep(lessonId: string, stepId: string): void;
  restartLesson(lessonId: string): void;
  recordQuestion(input: QuestionResultInput): number;
  completeLesson(lessonId: string): { xpAwarded: number; chapterXpAwarded: number };
  applyAssessment(
    entries: AssessmentEntry[],
    source: MasterySource,
    placement?: PlacementResult,
  ): void;
  setProjectCode(projectId: string, code: string): void;
  toggleProjectMilestone(projectId: string, milestoneId: string): void;
  completeProject(projectId: string): number;
  importProgress(serialized: string): void;
  resetProgress(): void;
  exportProgress(): string;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(() => createDefaultProgress());
  const [loaded, setLoaded] = useState(false);
  const stateRef = useRef(state);
  const saveWarningShown = useRef(false);

  const commit = useCallback(
    (updater: (previous: ProgressState) => ProgressState): ProgressState => {
      const next = updater(stateRef.current);
      if (next !== stateRef.current) {
        stateRef.current = next;
        setState(next);
      }
      return next;
    },
    [],
  );

  useEffect(() => {
    const saved = progressRepository.load();
    stateRef.current = saved;
    setState(saved);
    setLoaded(true);
    if (progressRepository.lastLoadError) {
      toast.warning("Saved progress could not be read", {
        description: progressRepository.lastLoadError,
      });
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkTheme(state.theme));
    document.documentElement.dataset["theme"] = state.theme;
    document.documentElement.style.colorScheme = isDarkTheme(state.theme) ? "dark" : "light";
    if (!loaded) return;
    const saved = progressRepository.save(state);
    if (!saved && !saveWarningShown.current) {
      saveWarningShown.current = true;
      toast.error("Progress is not being saved", {
        description: progressRepository.lastSaveError ?? "Your browser blocked local storage.",
      });
    }
    if (saved) saveWarningShown.current = false;
  }, [loaded, state]);

  const value = useMemo<ProgressContextValue>(
    () => ({
      state,
      loaded,
      setName: (name) => {
        commit((previous) => ({ ...previous, name }));
      },
      finishWelcome: (motivation, experience, dailyGoal) => {
        commit((previous) => ({
          ...previous,
          dailyGoal,
          welcome: { completed: true, motivation, experience },
        }));
      },
      setTheme: (theme) => {
        commit((previous) => ({ ...previous, theme }));
      },
      setCourse: (course) => {
        commit((previous) => ({ ...previous, course }));
      },
      skipLessons: (lessonIds) => {
        commit((previous) => skipLessonsRules(previous, lessonIds));
      },
      setDailyGoal: (dailyGoal) => {
        commit((previous) => ({ ...previous, dailyGoal }));
      },
      setPlaygroundCode: (playgroundCode) => {
        commit((previous) => ({ ...previous, playgroundCode }));
      },
      setPosition: (lessonId, stepIndex) => {
        commit((previous) => setLessonPosition(previous, lessonId, stepIndex));
      },
      markStep: (lessonId, stepId) => {
        commit((previous) => markStepRules(previous, lessonId, stepId));
      },
      restartLesson: (lessonId) => {
        commit((previous) => restartLessonRules(previous, lessonId));
      },
      recordQuestion: (input) => {
        const result = applyQuestionResult(stateRef.current, input);
        stateRef.current = result.state;
        setState(result.state);
        return result.xpAwarded;
      },
      completeLesson: (lessonId) => {
        const result = completeLessonRules(stateRef.current, lessonId);
        stateRef.current = result.state;
        setState(result.state);
        return { xpAwarded: result.xpAwarded, chapterXpAwarded: result.chapterXpAwarded };
      },
      applyAssessment: (entries, source, placement) => {
        commit((previous) => applyAssessmentResults(previous, entries, source, placement));
      },
      setProjectCode: (projectId, code) => {
        commit((previous) => setProjectCodeRules(previous, projectId, code));
      },
      toggleProjectMilestone: (projectId, milestoneId) => {
        commit((previous) => toggleProjectMilestoneRules(previous, projectId, milestoneId));
      },
      completeProject: (projectId) => {
        const result = completeProjectRules(stateRef.current, projectId);
        stateRef.current = result.state;
        setState(result.state);
        return result.xpAwarded;
      },
      importProgress: (serialized) => {
        const imported = progressRepository.import(serialized);
        stateRef.current = imported;
        setState(imported);
        toast.success("Progress imported", {
          description: "Your saved learning data is now active.",
        });
      },
      resetProgress: () => {
        progressRepository.reset();
        const fresh = createDefaultProgress(stateRef.current.theme);
        stateRef.current = fresh;
        setState(fresh);
        toast.success("Progress reset", {
          description: "Your learning data has been cleared on this device.",
        });
      },
      exportProgress: () => progressRepository.export(stateRef.current),
    }),
    [commit, loaded, state],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error("useProgress must be used inside ProgressProvider");
  return context;
}
