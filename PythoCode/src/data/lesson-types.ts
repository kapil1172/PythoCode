export interface QuestionOption {
  id: string;
  text: string;
  feedback: string;
}

interface StepBase {
  id: string;
  title: string;
}

export interface ExplainStep extends StepBase {
  type: "explain";
  paragraphs: string[];
}

/** A demonstration: prewritten code the learner reads, edits, and runs. */
export interface CodeStep extends StepBase {
  type: "code";
  introduction: string;
  code: string;
  explanation: string[];
  expectedOutput: string;
  /** True when running this example intentionally raises an error (e.g. a NameError demo). */
  expectedError?: boolean;
  canTrace?: boolean;
}

export interface PredictStep extends StepBase {
  type: "predict";
  prompt: string;
  code?: string;
  options: QuestionOption[];
  answerId: string;
  hint: string;
  solution: string;
  explanation: string;
}

export interface CheckStep extends StepBase {
  type: "check";
  prompt: string;
  options: QuestionOption[];
  answerId: string;
  hint: string;
  solution: string;
  explanation: string;
}

/** An active coding exercise. `starterCode` is empty or an intentional partial/buggy start. */
export interface TryStep extends StepBase {
  type: "try";
  prompt: string;
  starterCode: string;
  /** Shown inside the empty editor. Never the full solution. */
  placeholder?: string;
  /** Short syntax reference shown above or beside the editor. */
  syntaxReference?: string;
  tests: string;
  hint: string;
  solution: string;
  explanation: string;
  expectedOutput?: string;
}

export interface RecapStep extends StepBase {
  type: "recap";
  points: string[];
}

export type LessonStep = ExplainStep | CodeStep | PredictStep | CheckStep | TryStep | RecapStep;

export interface RevisionNotes {
  keyPoints: string[];
  examples: Array<{ label: string; code: string }>;
}

export interface Lesson {
  id: string;
  levelId: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  steps: LessonStep[];
  revision?: RevisionNotes;
}

export interface LessonMeta {
  id: string;
  title: string;
  authored: boolean;
  prerequisites: string[];
  /** The assessment/mastery topic this lesson teaches. */
  topicId: string;
  project?: boolean;
}

export interface Level {
  id: string;
  number: number;
  title: string;
  description: string;
  lessons: LessonMeta[];
}
