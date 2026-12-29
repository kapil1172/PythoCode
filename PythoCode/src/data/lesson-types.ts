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

export interface CodeStep extends StepBase {
  type: "code";
  introduction: string;
  code: string;
  explanation: string[];
  expectedOutput: string;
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

export interface TryStep extends StepBase {
  type: "try";
  prompt: string;
  starterCode: string;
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

export interface Lesson {
  id: string;
  levelId: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  steps: LessonStep[];
}

export interface LessonMeta {
  id: string;
  title: string;
  authored: boolean;
  prerequisites: string[];
  project?: boolean;
}

export interface Level {
  id: string;
  number: number;
  title: string;
  description: string;
  lessons: LessonMeta[];
}
