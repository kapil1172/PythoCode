import type { Level, LessonMeta } from "./lesson-types";

function authored(id: string, title: string, prerequisites: string[], topicId = id): LessonMeta {
  return { id, title, authored: true, prerequisites, topicId };
}

function planned(id: string, title: string, prerequisites: string[], topicId = id): LessonMeta {
  return { id, title, authored: false, prerequisites, topicId };
}

function authoredChain(
  prefix: string,
  items: Array<[string, string]>,
  firstPrerequisite: string[],
): LessonMeta[] {
  return items.map(([id, title], index) => {
    const prerequisites = index === 0 ? firstPrerequisite : [`${prefix}-${index}`];
    return authored(id, title, prerequisites);
  });
}

function plannedChain(prefix: string, titles: string[], firstPrerequisite: string[]): LessonMeta[] {
  return titles.map((title, index) => {
    const id = `${prefix}-${index + 1}`;
    return planned(id, title, index === 0 ? firstPrerequisite : [`${prefix}-${index}`]);
  });
}

/** Level 1 keeps its original nine lesson ids so saved progress stays valid. */
const level1Lessons: LessonMeta[] = [
  authored("l1-1", "What is programming, and what is Python?", []),
  authored("l1-2", "Your first program: print()", ["l1-1"]),
  authored("l1-3", "Comments", ["l1-2"]),
  authored("l1-4", "Variables", ["l1-3"]),
  authored("l1-5", "Naming variables", ["l1-4"]),
  authored("l1-6", "Basic data types: integers, floats, strings, booleans", ["l1-5"]),
  authored("l1-7", "Checking types with type()", ["l1-6"]),
  authored("l1-8", "Reading error messages", ["l1-7"]),
  authored("l1-9", "Level 1 checkpoint (mixed review)", ["l1-8"]),
];

const level2Lessons = authoredChain(
  "l2",
  [
    ["l2-1", "if statements"],
    ["l2-2", "elif and else"],
    ["l2-3", "Nested conditions"],
    ["l2-4", "Boolean logic"],
    ["l2-5", "Combining conditions"],
    ["l2-6", "Practical decision-making"],
    ["l2-7", "Level 2 checkpoint (decision programs)"],
  ],
  ["l1-9"],
);

const level3Lessons = plannedChain(
  "l3",
  [
    "for loops",
    "while loops",
    "range()",
    "break and continue",
    "Nested loops",
    "Loop patterns",
    "Common loop mistakes",
    "Level 3 checkpoint (loop programs)",
  ],
  ["l2-7"],
);

const level4Lessons = plannedChain(
  "l4",
  [
    "Strings",
    "String indexing and slicing",
    "String methods",
    "Lists",
    "List indexing and slicing",
    "List methods",
    "Tuples",
    "Dictionaries",
    "Sets",
    "Nested data structures",
    "Level 4 checkpoint (data structures)",
  ],
  ["l3-8"],
);

const level5Lessons = plannedChain(
  "l5",
  [
    "Defining functions",
    "Parameters and arguments",
    "Return values",
    "Scope",
    "Default arguments",
    "Keyword arguments",
    "Recursion",
    "Reusable code (checkpoint)",
  ],
  ["l4-11"],
);

const level6Lessons = plannedChain(
  "l6",
  [
    "List comprehensions",
    "Useful built-in functions",
    "Sorting",
    "Lambda expressions",
    "Iteration patterns",
    "Modules",
    "Code organisation",
    "Level 6 checkpoint",
  ],
  ["l5-8"],
);

const level7Lessons = plannedChain(
  "l7",
  [
    "Exception handling",
    "Reading and writing files",
    "Debugging",
    "Dates and times",
    "JSON",
    "Standard library essentials",
    "Level 7 checkpoint",
  ],
  ["l6-8"],
);

const level8Lessons = plannedChain(
  "l8",
  [
    "Classes and objects",
    "Constructors",
    "Attributes",
    "Methods",
    "Inheritance",
    "Encapsulation",
    "Polymorphism",
    "Practical OOP",
    "Level 8 checkpoint",
  ],
  ["l7-7"],
);

const level9Lessons = plannedChain(
  "l9",
  [
    "Iterators and generators",
    "Decorators",
    "Context managers",
    "Type hints",
    "Virtual environments and packages",
    "Testing",
    "APIs",
    "Advanced Python patterns",
    "Advanced checkpoint",
  ],
  ["l8-9"],
);

export const LEVELS: Level[] = [
  {
    id: "level-1",
    number: 1,
    title: "Python Foundations",
    description: "Read, write, and run your first Python programs with confidence.",
    lessons: level1Lessons,
  },
  {
    id: "level-2",
    number: 2,
    title: "Decisions and Logic",
    description: "Make programs choose different paths based on conditions.",
    lessons: level2Lessons,
  },
  {
    id: "level-3",
    number: 3,
    title: "Loops",
    description: "Repeat work precisely without repeating yourself.",
    lessons: level3Lessons,
  },
  {
    id: "level-4",
    number: 4,
    title: "Data Structures",
    description: "Organise related values with strings, lists, tuples, dictionaries, and sets.",
    lessons: level4Lessons,
  },
  {
    id: "level-5",
    number: 5,
    title: "Functions",
    description: "Give names to reusable pieces of behaviour and build larger programs.",
    lessons: level5Lessons,
  },
  {
    id: "level-6",
    number: 6,
    title: "Writing Better Python",
    description: "Write shorter, clearer Python with comprehensions, built-ins, and modules.",
    lessons: level6Lessons,
  },
  {
    id: "level-7",
    number: 7,
    title: "Practical Python",
    description: "Handle errors, files, dates, JSON, and the standard library.",
    lessons: level7Lessons,
  },
  {
    id: "level-8",
    number: 8,
    title: "Object-Oriented Programming",
    description: "Model real problems with classes, objects, inheritance, and polymorphism.",
    lessons: level8Lessons,
  },
  {
    id: "level-9",
    number: 9,
    title: "Advanced Python (optional)",
    description: "Explore generators, decorators, typing, testing, and APIs when you are ready.",
    lessons: level9Lessons,
  },
];

export const ALL_LESSONS = LEVELS.flatMap((level) => level.lessons);
export const AUTHORED_LESSONS = ALL_LESSONS.filter((lesson) => lesson.authored);
export const PLANNED_LESSONS = ALL_LESSONS.filter((lesson) => !lesson.authored);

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
  return (
    AUTHORED_LESSONS.find((lesson) => !completedIds.includes(lesson.id)) ?? AUTHORED_LESSONS[0]!
  );
}

export function getAuthoredLessonsForLevel(level: Level): LessonMeta[] {
  return level.lessons.filter((lesson) => lesson.authored);
}
