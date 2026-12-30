import type { Lesson } from "../lesson-types";

export const lesson: Lesson = {
  id: "l1-9",
  levelId: "level-1",
  title: "Level 1 checkpoint (mixed review)",
  description:
    "Bring together print(), comments, variables, naming, data types, and error reading.",
  estimatedMinutes: 12,
  steps: [
    {
      id: "explain",
      type: "explain",
      title: "A small program, several ideas",
      paragraphs: [
        "You now have the building blocks for a small Python program. You can display values, leave notes for readers, store values under useful names, and check their types.",
        "This checkpoint mixes those ideas on purpose. Real programs do not arrive one topic at a time; they combine simple instructions to do something useful.",
        "Read carefully, predict before you run, and use any error as a clue. You can retry every question and exercise.",
      ],
    },
    {
      id: "example",
      type: "code",
      title: "Review variables and output",
      introduction: "Follow the values through this short program before you run it.",
      code: 'language = "Python"\nlevel = 1\nprint(language)\nprint(level)',
      explanation: [
        "language refers to a string and level refers to an integer.",
        "The two print() calls display the values in the order they appear.",
        "The assignments themselves do not produce output.",
      ],
      expectedOutput: "Python\n1",
      canTrace: true,
    },
    {
      id: "example-2",
      type: "code",
      title: "Review comments and types",
      introduction: "This example combines a comment, a boolean, and a type check.",
      code: "# A boolean records whether something is true\nis_ready = True\nprint(type(is_ready))",
      explanation: [
        "The first line is a comment and does not run.",
        "is_ready stores the boolean True.",
        "type(is_ready) reports bool, and print() displays that result.",
      ],
      expectedOutput: "<class 'bool'>",
      canTrace: true,
    },
    {
      id: "predict",
      type: "predict",
      title: "Predict the mixed output",
      prompt: "What will this program print?",
      code: '# Display two values\nname = "Ada"\nscore = 7\nprint(name)\nprint(type(score))',
      options: [
        {
          id: "a",
          text: "Ada\n<class 'int'>",
          feedback: "Correct. Ada is a string and score contains the integer 7.",
        },
        {
          id: "b",
          text: "Ada\n7",
          feedback:
            "The second instruction prints type(score), not score itself, so it reports int.",
        },
        {
          id: "c",
          text: "Display two values\nAda\n<class 'int'>",
          feedback: "The comment is ignored by Python and does not become output.",
        },
      ],
      answerId: "a",
      hint: "Ignore the comment, then look closely at the second print: is it printing score or type(score)?",
      solution: "Ada\n<class 'int'>",
      explanation:
        "The first print displays the string. The second prints the type of the integer value stored in score.",
    },
    {
      id: "check",
      type: "check",
      title: "Spot the misconception",
      prompt: "Which line creates a string variable called course with the value Python?",
      options: [
        {
          id: "a",
          text: 'course = "Python"',
          feedback:
            "Correct. The assignment uses a descriptive name and quotation marks make Python a string.",
        },
        {
          id: "b",
          text: "course = Python",
          feedback:
            "Without quotes, Python treats Python as a variable name. Unless that name already exists, this causes a NameError.",
        },
        {
          id: "c",
          text: 'print("course = Python")',
          feedback: "This prints text; it does not create a variable called course.",
        },
      ],
      answerId: "a",
      hint: "Creating a variable needs assignment, and text needs quotation marks.",
      solution: 'course = "Python"',
      explanation:
        "The variable name goes on the left of = and the string value goes on the right in quotes.",
    },
    {
      id: "try",
      type: "try",
      title: "Write a Level 1 review program",
      prompt:
        'Create course = "Python" and completed = 9. Add a comment, then print course and completed on separate lines. Write the whole review program yourself.',
      starterCode: "",
      placeholder: "# Add a comment\n# Create the two variables\n# Print them in order",
      syntaxReference:
        '# comment\ncourse = "Python"\ncompleted = 0\nprint(course)\nprint(completed)',
      tests:
        'assert __user_globals["course"] == "Python", "course should contain Python"\nassert __user_globals["completed"] == 9, "completed should contain 9"\nassert "#" in __user_code, "Include a comment"\nassert __captured_output.strip().splitlines() == ["Python", "9"], "Print course and completed in order"',
      hint: "Use two assignments, a line beginning with #, and two print() calls. Keep the variable names exactly course and completed.",
      solution:
        '# This program reviews Level 1\ncourse = "Python"\ncompleted = 9\nprint(course)\nprint(completed)',
      explanation:
        "The comment documents the program, the assignments store a string and an integer, and the two print calls display their values in order.",
      expectedOutput: "Python\n9",
    },
    {
      id: "recap",
      type: "recap",
      title: "Level 1 complete",
      points: [
        "You can write and run small Python programs with print().",
        "You can use comments, variables, descriptive names, and four basic data types.",
        "You can check a value with type() and use errors to guide a fix.",
        "Level 2 will build on these foundations with data and operations.",
      ],
    },
  ],
};
