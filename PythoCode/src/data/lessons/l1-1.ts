import type { Lesson } from "../lesson-types";

export const lesson: Lesson = {
  id: "l1-1",
  levelId: "level-1",
  title: "What is programming, and what is Python?",
  description: "Understand what a program is and why Python is a useful first language.",
  estimatedMinutes: 6,
  steps: [
    {
      id: "explain",
      type: "explain",
      title: "Instructions a computer can follow",
      paragraphs: [
        "Programming means writing precise instructions that a computer can follow. A program is a collection of those instructions, usually saved in a file.",
        "Python is a programming language: a set of words and rules for writing those instructions. It is designed to be readable, which makes it a friendly place to start.",
        "You do not need to know how a computer works inside. For now, think of Python as a careful assistant that does exactly what your instructions say, in order.",
      ],
    },
    {
      id: "example",
      type: "code",
      title: "A tiny Python program",
      introduction:
        "This program contains one instruction. The word print tells Python to show text on the screen.",
      code: 'print("Hello, programmer!")',
      explanation: [
        "print is a Python instruction for displaying a value.",
        "The parentheses hold the value we want to display.",
        "The quotation marks tell Python that Hello, programmer! is text.",
      ],
      expectedOutput: "Hello, programmer!",
      canTrace: true,
    },
    {
      id: "example-2",
      type: "code",
      title: "Instructions run in order",
      introduction:
        "A program can contain more than one instruction. Python starts at the top and works down.",
      code: 'print("First instruction")\nprint("Second instruction")',
      explanation: [
        "The first line runs before the second line.",
        "Each print instruction displays its own line of output.",
        "Changing the order of the lines changes the order of the output.",
      ],
      expectedOutput: "First instruction\nSecond instruction",
      canTrace: true,
    },
    {
      id: "predict",
      type: "predict",
      title: "Predict the order",
      prompt: "What will this program print?",
      code: 'print("Python")\nprint("is")\nprint("readable")',
      options: [
        {
          id: "a",
          text: "Python\nis\nreadable",
          feedback:
            "Correct. Python follows the instructions from top to bottom, one line at a time.",
        },
        {
          id: "b",
          text: "readable\nis\nPython",
          feedback:
            "That would be the reverse order. Python starts with the first instruction, not the last.",
        },
        {
          id: "c",
          text: "Python is readable",
          feedback:
            "The words are related, but each print instruction creates its own output line.",
        },
      ],
      answerId: "a",
      hint: "Read the three lines aloud in the order they appear.",
      solution: "Python\nis\nreadable",
      explanation:
        "There are three print instructions, so there are three lines of output in the same order as the program.",
    },
    {
      id: "check",
      type: "check",
      title: "Check your understanding",
      prompt: "Which statement best describes a program?",
      options: [
        {
          id: "a",
          text: "A set of instructions a computer can follow",
          feedback: "Exactly. A program tells a computer what to do using precise instructions.",
        },
        {
          id: "b",
          text: "A computer's physical keyboard",
          feedback:
            "A keyboard is hardware. A program is made of instructions, not a physical part.",
        },
        {
          id: "c",
          text: "A guess about what a computer might do",
          feedback:
            "Programs are not guesses. Their instructions must be written precisely so Python can follow them.",
        },
      ],
      answerId: "a",
      hint: "Think about the instructions you just ran.",
      solution: "A set of instructions a computer can follow",
      explanation:
        "Programming is the act of writing those instructions; Python is one language for doing it.",
    },
    {
      id: "try",
      type: "try",
      title: "Write your first instruction",
      prompt:
        "Write a program that prints exactly: I am learning Python. Type the code yourself, then press Run to check it.",
      starterCode: "",
      placeholder: "# Type your first Python program here",
      syntaxReference: 'print("your text here")',
      tests:
        'assert __captured_output.strip() == "I am learning Python", "Print exactly: I am learning Python"',
      hint: "Keep print, the parentheses, and the quotation marks. Put the sentence inside the quotes.",
      solution: 'print("I am learning Python")',
      explanation:
        "Your program sends one precise instruction to Python. The text inside the quotation marks is what appears in the output.",
      expectedOutput: "I am learning Python",
    },
    {
      id: "recap",
      type: "recap",
      title: "You have started programming",
      points: [
        "A program is a set of instructions a computer follows.",
        "Python is a readable programming language.",
        "Python runs instructions from top to bottom.",
        "print displays a value in the output.",
      ],
    },
  ],
};
