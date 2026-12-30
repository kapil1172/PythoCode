import type { Lesson } from "../lesson-types";

export const lesson: Lesson = {
  id: "l1-8",
  levelId: "level-1",
  title: "Reading error messages",
  description: "Use tracebacks and plain-English clues to find and fix common beginner mistakes.",
  estimatedMinutes: 9,
  steps: [
    {
      id: "explain",
      type: "explain",
      title: "Errors are clues, not a verdict",
      paragraphs: [
        "An error means Python could not finish an instruction. It does not mean you cannot program. The error message is information about where to look next.",
        "A traceback is Python's error report. Start with the last line to see the error type and a short description, then use the line number to find the relevant instruction.",
        "In this course, every Python error also includes a plain-English explanation. The original traceback remains available so you can learn to read the real message too.",
      ],
    },
    {
      id: "example",
      type: "code",
      title: "A NameError points to a missing name",
      introduction:
        "Run this program. The error is intentional: the variable has not been created.",
      code: "print(missing_message)",
      explanation: [
        "missing_message has not been assigned a value.",
        "Python stops at the line that uses the unknown name.",
        "The fix is to create the variable before this line, or correct its spelling if it was meant to be another name.",
      ],
      expectedOutput: "NameError: name 'missing_message' is not defined",
      expectedError: true,
      canTrace: false,
    },
    {
      id: "example-2",
      type: "code",
      title: "Fix the name, then run again",
      introduction:
        "This version creates the name before using it. Compare it with the previous example.",
      code: 'message = "Now Python knows this name"\nprint(message)',
      explanation: [
        "The assignment creates message before print uses it.",
        "The name is spelled exactly the same in both lines.",
        "Reading an error often suggests a small, specific change rather than a complete rewrite.",
      ],
      expectedOutput: "Now Python knows this name",
      canTrace: true,
    },
    {
      id: "predict",
      type: "predict",
      title: "Where will Python stop?",
      prompt: "What happens when this program runs?",
      code: 'greeting = "Hello"\nprint(greeting)\nprint(unknown_name)',
      options: [
        {
          id: "a",
          text: "Hello is printed, then a NameError reports unknown_name",
          feedback:
            "Correct. The first two lines run successfully before Python reaches the unknown name.",
        },
        {
          id: "b",
          text: "Nothing runs because the program contains an error",
          feedback:
            "Python runs earlier instructions until it reaches the error, so Hello is printed first.",
        },
        {
          id: "c",
          text: "Hello is printed twice",
          feedback:
            "The second print uses a different, undefined name and cannot display greeting again.",
        },
      ],
      answerId: "a",
      hint: "Python executes lines in order and stops when it reaches the unknown name.",
      solution: "Hello is printed, then a NameError reports unknown_name",
      explanation:
        "A runtime error stops the program at the point where Python cannot continue; earlier output is still real output.",
    },
    {
      id: "check",
      type: "check",
      title: "Read the traceback in a useful order",
      prompt:
        "Which part of a traceback usually names the error type and gives a short description?",
      options: [
        {
          id: "a",
          text: "The last line",
          feedback:
            "Correct. The final line usually names the error, such as NameError, and describes the problem.",
        },
        {
          id: "b",
          text: "The very first character only",
          feedback:
            "The first line can provide context, but the last line normally gives the most direct error description.",
        },
        {
          id: "c",
          text: "The longest variable name",
          feedback:
            "Variable names can be clues, but they do not replace reading the actual error line.",
        },
      ],
      answerId: "a",
      hint: "Look for the line that starts with an error name such as NameError or TypeError.",
      solution: "The last line",
      explanation:
        "Read the final error line first, then use the line numbers above it to locate the instruction to inspect.",
    },
    {
      id: "try",
      type: "try",
      title: "Fix a NameError",
      prompt:
        "Fix this broken program so it prints Hello there. It creates the greeting in the wrong place — repair it, then run to check.",
      starterCode: 'print(greeting)\ngreeting = "Hello there"',
      placeholder: "# Fix the order of these lines",
      syntaxReference: 'name = "value"\nprint(name)',
      tests:
        'assert __user_globals["greeting"] == "Hello there", "greeting should contain Hello there"\nassert __captured_output.strip() == "Hello there", "Print the greeting variable"',
      hint: 'Put the assignment greeting = "Hello there" before print(greeting), and keep the spelling identical.',
      solution: 'greeting = "Hello there"\nprint(greeting)',
      explanation:
        "The variable exists before it is used, so Python can look up its value and print it without a NameError.",
      expectedOutput: "Hello there",
    },
    {
      id: "recap",
      type: "recap",
      title: "Use errors to take the next step",
      points: [
        "An error explains what prevented Python from continuing.",
        "Read the last traceback line for the error type and description.",
        "Use the line number to find the instruction to inspect.",
        "Earlier instructions may have run and produced output before a runtime error.",
      ],
    },
  ],
};
