import type { AssessmentQuestion } from "@/data/assessment";
import { AUTHORED_LESSONS } from "@/data/curriculum";
import type { AssessmentEntry } from "./rules";
import type { MasteryLevel, PlacementResult } from "./types";

export interface AssessmentAnswer {
  question: AssessmentQuestion;
  correct: boolean;
}

function levelFor(correct: number, total: number): MasteryLevel {
  if (total > 0 && correct === total) return "mastered";
  if (correct > 0) return "partial";
  return "weak";
}

export interface PlacementSummary {
  entries: AssessmentEntry[];
  placement: PlacementResult;
}

/**
 * Turn placement answers into per-topic mastery and a recommended lesson.
 * Unanswered topics after the last answered question are ignored, so finishing
 * early recommends the next lesson after the material actually covered.
 */
export function summarizePlacement(
  answers: AssessmentAnswer[],
  timestamp = new Date(),
): PlacementSummary {
  const byTopic = new Map<string, { correct: number; total: number }>();
  for (const answer of answers) {
    const entry = byTopic.get(answer.question.lessonId) ?? { correct: 0, total: 0 };
    entry.total += 1;
    if (answer.correct) entry.correct += 1;
    byTopic.set(answer.question.lessonId, entry);
  }
  const topics: PlacementResult["topics"] = {};
  const entries: AssessmentEntry[] = [];
  for (const [topicId, counts] of byTopic) {
    topics[topicId] = counts;
    entries.push({
      topicId,
      level: levelFor(counts.correct, counts.total),
      correct: counts.correct,
      total: counts.total,
    });
  }

  const lastAnswered = answers.at(-1)?.question.lessonId;
  const lastIndex = lastAnswered
    ? AUTHORED_LESSONS.findIndex((lesson) => lesson.id === lastAnswered)
    : -1;
  // Past the last tested lesson, start at the final lesson (everything is already mastered).
  let recommended =
    lastIndex >= 0
      ? (AUTHORED_LESSONS[lastIndex + 1] ?? AUTHORED_LESSONS[lastIndex]!)
      : AUTHORED_LESSONS[0]!;
  if (lastIndex >= 0) {
    for (let index = 0; index <= lastIndex; index += 1) {
      const lesson = AUTHORED_LESSONS[index]!;
      if (topics[lesson.id] && byTopic.get(lesson.id)?.correct !== byTopic.get(lesson.id)?.total) {
        recommended = lesson;
        break;
      }
    }
  }
  return {
    entries,
    placement: {
      completedAt: timestamp.toISOString(),
      recommendedLessonId: recommended.id,
      topics,
    },
  };
}

/** Mastery for a single-topic test-out: every question must be correct to skip the lesson. */
export function summarizeTopicTestOut(
  topicId: string,
  answers: AssessmentAnswer[],
): AssessmentEntry {
  const correct = answers.filter((answer) => answer.correct).length;
  const total = answers.length;
  return { topicId, level: levelFor(correct, total), correct, total };
}
