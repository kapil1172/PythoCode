import type { Lesson } from "../lesson-types";

export const lesson: Lesson = {
  id: "l1-4",
  levelId: "level-1",
  title: "Variables",
  description:
    "Store values with names, use them later, and change them when your program needs to.",
  estimatedMinutes: 9,
  steps: [
    {
      id: "explain",
      type: "explain",
      title: "Give a value a name",
      paragraphs: [
        "A variable is a name that refers to a value. Instead of repeating a value everywhere, you can give it a meaningful name and use that name later.",
        "The equals sign in Python means ‘store this value under this name’. It is an assignment instruction, not a question about whether two things are equal.",
        "A variable can be changed by assigning a new value to the same name. If you use a name before creating it, Python reports a NameError, which is a helpful clue about what went wrong.",
      ],
    },
    {
      id: "example",
      type: "code",
      title: "Store and use a value",
      introduction: "The first line creates a variable called name. The second line uses it.",
      code: 'name = "Ada"\nprint(name)',
      explanation: [
        'name = "Ada" stores the string Ada under the name name.',
        "print(name) looks up the value referred to by name.",
        "The output is Ada, without quotation marks, because print displays the string's value.",
      ],
      expectedOutput: "Ada",
      canTrace: true,
    },
    {
      id: "example-2",
      type: "code",
      title: "A variable can change",
      introduction: "Step through this example to watch score change from 4 to 7.",
      code: "score = 4\nprint(score)\nscore = 7\nprint(score)",
      explanation: [
        "The first assignment gives score the value 4.",
        "The second assignment replaces that value with 7.",
        "The two print instructions see different values because the variable changed between them.",
      ],
      expectedOutput: "4\n7",
      canTrace: true,
    },
    {
      id: "predict",
      type: "predict",
      title: "Follow the changing value",
      prompt: "What will this program print?",
      code: "count = 2\ncount = 5\nprint(count)",
      options: [
        {
          id: "a",
          text: "5",
          feedback: "Correct. The second assignment replaces 2 before print(count) runs.",
        },
        {
          id: "b",
          text: "2",
          feedback:
            "2 was the first value, but the next line changes count to 5 before it is printed.",
        },
        {
          id: "c",
          text: "2\n5",
          feedback: "There is only one print instruction, and it runs after both assignments.",
        },
      ],
      answerId: "a",
      hint: "Which assignment happens immediately before print(count)?",
      solution: "5",
      explanation:
        "Assignment updates the value associated with a name. The final value at the moment of printing is 5.",
    },
    {
      id: "check",
      type: "check",
      title: "What does assignment mean?",
      prompt: "What does the line score = 10 do?",
      options: [
        {
          id: "a",
          text: "Stores the value 10 under the name score",
          feedback: "Correct. The name can now be used to refer to 10.",
        },
        {
          id: "b",
          text: "Prints the number 10",
          feedback: "Assignment does not print. You would need print(score) to display the value.",
        },
        {
          id: "c",
          text: "Asks whether score is equal to 10",
          feedback: "A single equals sign assigns a value. It is not the comparison operation.",
        },
      ],
      answerId: "a",
      hint: "Look at the single equals sign and think about what the name will refer to afterwards.",
      solution: "Stores the value 10 under the name score",
      explanation: "The variable name is on the left and the value to store is on the right.",
    },
    {
      id: "try",
      type: "try",
      title: "Create and use a variable",
      prompt:
        "Create a variable called favorite_color with the value blue, then print it. Type both lines yourself.",
      starterCode: "",
      placeholder: "# Create the variable\n# Then print it",
      syntaxReference: 'variable_name = "value"\nprint(variable_name)',
      tests:
        'assert __user_globals["favorite_color"] == "blue", "favorite_color should contain the string blue"\nassert __captured_output.strip() == "blue", "Print the value of favorite_color"',
      hint: "Put favorite_color on the left of = and the string blue on the right. Then pass the variable name to print().",
      solution: 'favorite_color = "blue"\nprint(favorite_color)',
      explanation:
        "The assignment creates the variable, and print(favorite_color) uses the stored value rather than creating a new string.",
      expectedOutput: "blue",
    },
    {
      id: "recap",
      type: "recap",
      title: "Variables connect values to names",
      points: [
        "A variable is a name that refers to a value.",
        "A single equals sign assigns a value to a name.",
        "Assigning to the same name again changes its value.",
        "Using a name before creating it causes a NameError.",
      ],
    },
  ],
};
