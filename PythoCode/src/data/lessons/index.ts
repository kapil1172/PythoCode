import type { Lesson } from "../lesson-types";
import { lesson as l11 } from "./l1-1";
import { lesson as l12 } from "./l1-2";
import { lesson as l13 } from "./l1-3";
import { lesson as l14 } from "./l1-4";
import { lesson as l15 } from "./l1-5";
import { lesson as l16 } from "./l1-6";
import { lesson as l17 } from "./l1-7";
import { lesson as l18 } from "./l1-8";
import { lesson as l19 } from "./l1-9";
import { level2Lessons } from "./l2";

export const LESSONS: Lesson[] = [l11, l12, l13, l14, l15, l16, l17, l18, l19, ...level2Lessons];

export function getLesson(id: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.id === id);
}
