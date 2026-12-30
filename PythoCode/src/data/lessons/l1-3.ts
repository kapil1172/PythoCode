import type { Lesson } from "../lesson-types";

export const lesson: Lesson = {
  id: "l1-3",
  levelId: "level-1",
  title: "Comments",
  description: "Add notes for people without changing what Python does.",
  estimatedMinutes: 6,
  steps: [
    {
      id: "explain",
      type: "explain",
      title: "Notes for humans, not instructions",
      paragraphs: [
        "A comment is a note in a program that Python ignores. Comments explain why something is written, remind you what to do next, or make a tricky line easier to understand.",
        "In Python, a comment starts with the # symbol. Everything after # on that line is ignored by Python.",
        "Comments are for people reading the code, including your future self. They do not appear in the program's output.",
      ],
    },
    {
      id: "example",
      type: "code",
      title: "A comment on its own line",
      introduction: "The first line is a note. Only the second line gives Python an instruction.",
      code: '# This program displays a greeting\nprint("Good morning!")',
      explanation: [
        "# begins a comment, so Python skips the whole first line.",
        "The second line is ordinary Python and runs normally.",
        "The output contains the greeting, not the comment.",
      ],
      expectedOutput: "Good morning!",
      canTrace: true,
    },
    {
      id: "example-2",
      type: "code",
      title: "A comment beside code",
      introduction: "A comment can also follow an instruction on the same line.",
      code: 'print("I can read this")  # This note is ignored\n# print("This line does not run")',
      explanation: [
        "The first print() runs because its code comes before the # symbol.",
        "The note after # is ignored.",
        "The second print() is commented out, so it does not run at all.",
      ],
      expectedOutput: "I can read this",
      canTrace: true,
    },
    {
      id: "predict",
      type: "predict",
      title: "Which lines run?",
      prompt: "What will this program print?",
      code: '# print("hidden")\nprint("visible")  # a helpful note',
      options: [
        {
          id: "a",
          text: "visible",
          feedback: "Correct. The first instruction is commented out, while the second one runs.",
        },
        {
          id: "b",
          text: "hidden\nvisible",
          feedback:
            "The # before the first print makes that entire line a comment, so hidden is not printed.",
        },
        {
          id: "c",
          text: "a helpful note",
          feedback: "The note after # is for a human reader and is not sent to the output.",
        },
      ],
      answerId: "a",
      hint: "Find the # symbols and ignore everything they affect.",
      solution: "visible",
      explanation: "Only the active print() instruction runs. Both comments are ignored.",
    },
    {
      id: "check",
      type: "check",
      title: "What does a comment do?",
      prompt: "Why would you add a comment to a Python program?",
      options: [
        {
          id: "a",
          text: "To explain the code to a human reader",
          feedback:
            "Correct. Comments make the purpose of code clearer without changing its behaviour.",
        },
        {
          id: "b",
          text: "To make Python run the line twice",
          feedback: "Comments do not repeat instructions. Python ignores them completely.",
        },
        {
          id: "c",
          text: "To display a note in the output",
          feedback: "A comment is not output. Use print() when you want Python to display text.",
        },
      ],
      answerId: "a",
      hint: "Comments are communication between people, not instructions for Python.",
      solution: "To explain the code to a human reader",
      explanation: "Use comments for useful context. Python skips them when it runs the program.",
    },
    {
      id: "try",
      type: "try",
      title: "Add a useful comment",
      prompt:
        "Print exactly Comments help humans and add a comment explaining what the program does. Write both lines yourself.",
      starterCode: "",
      placeholder: "# Write your comment here\n# Then print the sentence",
      syntaxReference: '# this is a comment\nprint("text")',
      tests:
        'assert __captured_output.strip() == "Comments help humans", "The active print() must display Comments help humans"\nassert "#" in __user_code, "Add a comment using #"',
      hint: "Start a line with # for the note, then use print() on another line for the output.",
      solution: '# This program displays a short message\nprint("Comments help humans")',
      explanation: "The comment explains the program to a reader. Only print() creates output.",
      expectedOutput: "Comments help humans",
    },
    {
      id: "recap",
      type: "recap",
      title: "Comments make code easier to read",
      points: [
        "A comment is a note that Python ignores.",
        "# starts a comment and affects the rest of that line.",
        "Commenting out an instruction prevents it from running.",
        "Comments do not appear in the output.",
      ],
    },
  ],
};
