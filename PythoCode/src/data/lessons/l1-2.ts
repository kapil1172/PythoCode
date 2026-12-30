import type { Lesson } from "../lesson-types";

export const lesson: Lesson = {
  id: "l1-2",
  levelId: "level-1",
  title: "Your first program: print()",
  description:
    "Use print() to display text and values, and learn why quotes and parentheses matter.",
  estimatedMinutes: 8,
  steps: [
    {
      id: "explain",
      type: "explain",
      title: "Make Python show you something",
      paragraphs: [
        "print() is a function: a named instruction that performs a job. Its job is to display a value in the output panel.",
        "The value goes inside the parentheses. Text must be surrounded by matching quotation marks, called a string in Python. You will learn more about strings in the data types lesson.",
        "Python does not display quotation marks when it prints a string. They are part of the instruction, not part of the text you want to show.",
      ],
    },
    {
      id: "example",
      type: "code",
      title: "Print a string",
      introduction: "Run this example, then change the words inside the quotation marks.",
      code: 'print("Hello, world!")',
      explanation: [
        "print is the function name.",
        "( and ) surround the value given to the function.",
        '"Hello, world!" is a string, which means text.',
      ],
      expectedOutput: "Hello, world!",
      canTrace: true,
    },
    {
      id: "example-2",
      type: "code",
      title: "Print more than one line",
      introduction: "Each call to print() displays its value and then moves to a new line.",
      code: 'print("My name is Sam.")\nprint("I am writing Python.")',
      explanation: [
        "There are two separate calls to print().",
        "The first call finishes before the second call starts.",
        "The output has two lines because the two calls are on separate lines.",
      ],
      expectedOutput: "My name is Sam.\nI am writing Python.",
      canTrace: true,
    },
    {
      id: "predict",
      type: "predict",
      title: "What will this print?",
      prompt: "Choose the exact output.",
      code: 'print("one")\nprint("two")',
      options: [
        { id: "a", text: "one\ntwo", feedback: "Correct. Each print() call produces one line." },
        {
          id: "b",
          text: '"one"\n"two"',
          feedback:
            "The quotation marks tell Python where the string starts and ends; they are not printed.",
        },
        {
          id: "c",
          text: "one two",
          feedback:
            "Each print() call ends with a new line, so the values do not share one output line.",
        },
      ],
      answerId: "a",
      hint: "Notice that there are two separate print() calls.",
      solution: "one\ntwo",
      explanation:
        "The quotes are not part of the output, and print() adds a new line after each value.",
    },
    {
      id: "check",
      type: "check",
      title: "Which instruction is complete?",
      prompt: "Which line correctly prints the text Hello?",
      options: [
        {
          id: "a",
          text: 'print("Hello")',
          feedback: "Correct. The function name, parentheses, and matching quotes are all present.",
        },
        {
          id: "b",
          text: 'print("Hello)',
          feedback:
            "The closing parenthesis is missing, so Python cannot tell where the function call ends.",
        },
        {
          id: "c",
          text: "print(Hello)",
          feedback:
            "Without quotes, Python looks for a name called Hello instead of treating it as text.",
        },
      ],
      answerId: "a",
      hint: "Text needs quotes, and a function call needs both parentheses.",
      solution: 'print("Hello")',
      explanation:
        "A complete print instruction has a function name, a pair of parentheses, and a value inside them.",
    },
    {
      id: "try",
      type: "try",
      title: "Print your own message",
      prompt:
        "Write a program that prints exactly: Python is fun. Type the code yourself, then press Run to check it.",
      starterCode: "",
      placeholder: "# Use print() to display the sentence",
      syntaxReference: 'print("some text")',
      tests: 'assert __captured_output.strip() == "Python is fun", "Print exactly: Python is fun"',
      hint: "Use print() and put Python is fun inside double quotes.",
      solution: 'print("Python is fun")',
      explanation:
        "The quotes mark the text as a string, and print() displays that string without the quotes.",
      expectedOutput: "Python is fun",
    },
    {
      id: "recap",
      type: "recap",
      title: "print() is your first useful tool",
      points: [
        "A function is a named instruction that performs a job.",
        "print() displays a value in the output.",
        "Strings are text surrounded by matching quotation marks.",
        "Each print() call adds a new line after its output.",
      ],
    },
  ],
};
