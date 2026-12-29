export interface PlaygroundSample {
  id: string;
  label: string;
  code: string;
}

export const PLAYGROUND_SAMPLES: PlaygroundSample[] = [
  {
    id: "first-program",
    label: "Your first program",
    code: 'print("Hello, Python!")\nprint("I am writing real code.")\n',
  },
  {
    id: "comments",
    label: "Comments",
    code: '# This line explains the program\nprint("Comments help humans.")  # This runs\n',
  },
  {
    id: "variables",
    label: "Variables",
    code: 'name = "Ada"\nscore = 10\nprint(name)\nprint(score)\n',
  },
  {
    id: "naming",
    label: "Naming variables",
    code: 'favorite_language = "Python"\nlesson_count = 9\nprint(favorite_language)\nprint(lesson_count)\n',
  },
  {
    id: "data-types",
    label: "Basic data types",
    code: 'age = 12\nheight = 1.55\nlanguage = "Python"\nis_fun = True\nprint(age, height, language, is_fun)\n',
  },
  {
    id: "checking-types",
    label: "Checking types",
    code: 'values = [42, 3.14, "hello", False]\nfor value in values:\n    print(value, type(value).__name__)\n',
  },
  {
    id: "errors",
    label: "Fix an error",
    code: 'message = "A clear error is a clue"\nprint(message)\n',
  },
  {
    id: "checkpoint",
    label: "Level 1 review",
    code: 'language = "Python"\nlessons = 9\nis_beginner_friendly = True\nprint(language)\nprint(lessons)\nprint(is_beginner_friendly)\n',
  },
  {
    id: "step-through",
    label: "Step-through variables",
    code: 'count = 1\ncount = count + 2\nmessage = "Steps"\nprint(message, count)\n',
  },
];
