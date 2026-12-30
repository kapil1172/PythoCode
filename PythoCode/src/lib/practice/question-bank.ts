import { ASSESSMENT_QUESTIONS, assessmentQuestionId, toPracticeStep } from "@/data/assessment";
import { getLessonMeta } from "@/data/curriculum";
import { LESSONS } from "@/data/lessons";
import type { CheckStep, PredictStep, TryStep } from "@/data/lesson-types";
import { localDateKey } from "@/lib/progress/rules";
import type { ProgressState } from "@/lib/progress/types";

export type PracticeQuestion =
  | {
      id: string;
      lessonId: string;
      topicId: string;
      topic: string;
      kind: "choice";
      step: PredictStep | CheckStep;
    }
  | { id: string; lessonId: string; topicId: string; topic: string; kind: "code"; step: TryStep };

function buildBank(): PracticeQuestion[] {
  const bank: PracticeQuestion[] = [];
  for (const lesson of LESSONS) {
    for (const step of lesson.steps) {
      if (step.type === "predict" || step.type === "check") {
        bank.push({
          id: `${lesson.id}:${step.id}`,
          lessonId: lesson.id,
          topicId: lesson.id,
          topic: lesson.title,
          kind: "choice",
          step,
        });
      } else if (step.type === "try") {
        bank.push({
          id: `${lesson.id}:${step.id}`,
          lessonId: lesson.id,
          topicId: lesson.id,
          topic: lesson.title,
          kind: "code",
          step,
        });
      }
    }
  }
  for (const question of ASSESSMENT_QUESTIONS) {
    const step = toPracticeStep(question);
    const topic = getLessonMeta(question.lessonId)?.title ?? question.lessonId;
    bank.push({
      id: assessmentQuestionId(question),
      lessonId: question.lessonId,
      topicId: question.lessonId,
      topic,
      kind: step.type === "try" ? "code" : "choice",
      step,
    } as PracticeQuestion);
  }
  return bank;
}

export const QUESTION_BANK: PracticeQuestion[] = buildBank();

const BY_ID = new Map(QUESTION_BANK.map((question) => [question.id, question]));

export function getQuestion(id: string): PracticeQuestion | undefined {
  return BY_ID.get(id);
}

export function topicOptions(): Array<{ topicId: string; topic: string; count: number }> {
  const map = new Map<string, { topicId: string; topic: string; count: number }>();
  for (const question of QUESTION_BANK) {
    const entry = map.get(question.topicId);
    if (entry) entry.count += 1;
    else map.set(question.topicId, { topicId: question.topicId, topic: question.topic, count: 1 });
  }
  return [...map.values()];
}

/** Latest recorded result per question: true if the most recent attempt was correct. */
export function latestResults(state: ProgressState): Map<string, boolean> {
  const latest = new Map<string, { correct: boolean; timestamp: string }>();
  for (const attempt of state.attempts) {
    const existing = latest.get(attempt.questionId);
    if (!existing || attempt.timestamp >= existing.timestamp)
      latest.set(attempt.questionId, { correct: attempt.correct, timestamp: attempt.timestamp });
  }
  return new Map([...latest.entries()].map(([id, result]) => [id, result.correct]));
}

export function missedQuestions(state: ProgressState, topicId?: string): PracticeQuestion[] {
  const latest = latestResults(state);
  return QUESTION_BANK.filter(
    (question) => latest.get(question.id) === false && (!topicId || question.topicId === topicId),
  );
}

export function dueReviewQuestions(
  state: ProgressState,
  today = localDateKey(),
): PracticeQuestion[] {
  return Object.values(state.reviewItems)
    .filter((item) => item.dueDate <= today)
    .map((item) => BY_ID.get(item.questionId))
    .filter((question): question is PracticeQuestion => question !== undefined);
}

export function weakTopicQuestions(state: ProgressState): PracticeQuestion[] {
  const weakTopics = new Set(
    Object.values(state.mastery)
      .filter((entry) => entry.level !== "mastered")
      .map((entry) => entry.topicId),
  );
  return QUESTION_BANK.filter((question) => weakTopics.has(question.topicId));
}

/** Shuffle helper that prefers questions missed most recently first. */
export function prioritise(pool: PracticeQuestion[], state: ProgressState): PracticeQuestion[] {
  const latest = latestResults(state);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.sort(
    (a, b) => Number(latest.get(a.id) ?? true) - Number(latest.get(b.id) ?? true),
  );
}
