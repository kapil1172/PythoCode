import type { Level, LessonMeta } from "./lesson-types";

const levelOneTitles = [
  "What is programming, and what is Python?",
  "Your first program: print()",
  "Comments",
  "Variables",
  "Naming variables",
  "Basic data types: integers, floats, strings, booleans",
  "Checking types with type()",
  "Reading error messages",
  "Level 1 checkpoint (mixed review)",
];

const levelOneLessons: LessonMeta[] = levelOneTitles.map((title, index) => ({
  id: `l1-${index + 1}`,
  title,
  authored: true,
  prerequisites: index === 0 ? [] : [`l1-${index}`],
}));

function upcoming(id: string, title: string, prerequisites: string[], project = false): LessonMeta {
  return { id, title, authored: false, prerequisites, ...(project ? { project: true } : {}) };
}

export const LEVELS: Level[] = [
  {
    id: "level-1",
    number: 1,
    title: "Python Fundamentals",
    description: "Read, write, and run your first Python programs with confidence.",
    lessons: levelOneLessons,
  },
  {
    id: "level-2",
    number: 2,
    title: "Working with Data",
    description: "Combine text and numbers, convert values, and make useful comparisons.",
    lessons: [
      upcoming("l2-1", "Strings", ["l1-6"]),
      upcoming("l2-2", "String operations", ["l2-1"]),
      upcoming("l2-3", "f-strings", ["l2-2"]),
      upcoming("l2-4", "Numbers", ["l1-6"]),
      upcoming("l2-5", "Arithmetic operators", ["l2-4"]),
      upcoming("l2-6", "User input", ["l2-3"]),
      upcoming("l2-7", "Type conversion", ["l2-6"]),
      upcoming("l2-8", "Comparison operators", ["l1-6"]),
      upcoming("l2-9", "Logical operators", ["l2-8"]),
      upcoming("l2-10", "Assignment operators", ["l2-5"]),
    ],
  },
  {
    id: "level-3",
    number: 3,
    title: "Conditional Statements",
    description: "Make programs choose different paths based on conditions.",
    lessons: [
      upcoming("l3-1", "Making decisions", ["l2-8"]),
      upcoming("l3-2", "if", ["l3-1"]),
      upcoming("l3-3", "else", ["l3-2"]),
      upcoming("l3-4", "elif", ["l3-3"]),
      upcoming("l3-5", "Combining conditions", ["l2-9", "l3-4"]),
      upcoming("l3-6", "Nested conditions", ["l3-5"]),
      upcoming("l3-7", "Practical conditional programs", ["l3-6"]),
    ],
  },
  {
    id: "level-4",
    number: 4,
    title: "Loops",
    description: "Repeat work precisely without repeating yourself.",
    lessons: [
      upcoming("l4-1", "Introduction to loops", ["l3-7"]),
      upcoming("l4-2", "for loops", ["l4-1"]),
      upcoming("l4-3", "range()", ["l4-2"]),
      upcoming("l4-4", "while loops", ["l4-3"]),
      upcoming("l4-5", "break", ["l4-4"]),
      upcoming("l4-6", "continue", ["l4-5"]),
      upcoming("l4-7", "Nested loops", ["l4-6"]),
      upcoming("l4-8", "Practical loop exercises", ["l4-7"]),
    ],
  },
  {
    id: "level-5",
    number: 5,
    title: "Data Structures",
    description: "Organise related values with lists, tuples, dictionaries, and sets.",
    lessons: [
      upcoming("l5-1", "Lists", ["l4-8"]),
      upcoming("l5-2", "Accessing list elements", ["l5-1"]),
      upcoming("l5-3", "Modifying lists", ["l5-2"]),
      upcoming("l5-4", "List methods", ["l5-3"]),
      upcoming("l5-5", "Tuples", ["l5-4"]),
      upcoming("l5-6", "Dictionaries", ["l5-5"]),
      upcoming("l5-7", "Dictionary operations", ["l5-6"]),
      upcoming("l5-8", "Sets", ["l5-7"]),
      upcoming("l5-9", "Choosing the right data structure", ["l5-8"]),
    ],
  },
  {
    id: "level-6",
    number: 6,
    title: "Functions",
    description: "Give names to reusable pieces of behaviour and build larger programs.",
    lessons: [
      upcoming("l6-1", "Introduction to functions", ["l5-9"]),
      upcoming("l6-2", "Defining and calling functions", ["l6-1"]),
      upcoming("l6-3", "Parameters and arguments", ["l6-2"]),
      upcoming("l6-4", "Return values", ["l6-3"]),
      upcoming("l6-5", "Default parameters", ["l6-4"]),
      upcoming("l6-6", "Variable scope", ["l6-5"]),
      upcoming("l6-7", "Breaking programs into functions", ["l6-6"]),
    ],
  },
  {
    id: "level-7",
    number: 7,
    title: "Intermediate Python",
    description: "Use Python's wider toolkit and structure programs with objects.",
    lessons: [
      upcoming("l7-1", "String manipulation", ["l6-7"]),
      upcoming("l7-2", "Useful built-in functions", ["l7-1"]),
      upcoming("l7-3", "Modules and imports", ["l7-2"]),
      upcoming("l7-4", "Exception handling with try / except", ["l7-3"]),
      upcoming("l7-5", "Reading and writing files", ["l7-4"]),
      upcoming("l7-6", "Introduction to object-oriented programming", ["l7-5"]),
      upcoming("l7-7", "Classes and objects", ["l7-6"]),
      upcoming("l7-8", "Methods and attributes", ["l7-7"]),
    ],
  },
  {
    id: "level-8",
    number: 8,
    title: "Practical Projects",
    description: "Bring your skills together in five guided, runnable projects.",
    lessons: [
      upcoming("l8-1", "Basic calculator", ["l7-8"], true),
      upcoming("l8-2", "Number guessing game", ["l8-1"], true),
      upcoming("l8-3", "Quiz app", ["l8-2"], true),
      upcoming("l8-4", "Simple expense tracker", ["l8-3"], true),
      upcoming("l8-5", "Text-based adventure", ["l8-4"], true),
    ],
  },
];

export const ALL_LESSONS = LEVELS.flatMap((level) => level.lessons);
export const AUTHORED_LESSONS = LEVELS[0]?.lessons ?? [];

export function getLessonMeta(id: string): LessonMeta | undefined {
  return ALL_LESSONS.find((lesson) => lesson.id === id);
}

export function getLevelForLesson(id: string): Level | undefined {
  return LEVELS.find((level) => level.lessons.some((lesson) => lesson.id === id));
}

export function getNextAuthoredLesson(id: string): LessonMeta | undefined {
  const index = AUTHORED_LESSONS.findIndex((lesson) => lesson.id === id);
  return index >= 0 ? AUTHORED_LESSONS[index + 1] : undefined;
}

export function getFirstIncompleteLesson(completedIds: string[]): LessonMeta {
  return AUTHORED_LESSONS.find((lesson) => !completedIds.includes(lesson.id)) ?? AUTHORED_LESSONS[0]!;
}
