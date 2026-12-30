import type { Lesson } from "../lesson-types";

export const lesson: Lesson = {
  id: "l1-6",
  levelId: "level-1",
  title: "Basic data types: integers, floats, strings, booleans",
  description: "Recognise four fundamental kinds of values and see how they behave.",
  estimatedMinutes: 10,
  steps: [
    {
      id: "explain",
      type: "explain",
      title: "Values come in different kinds",
      paragraphs: [
        "A data type is the kind of a value. Python uses types to know what operations make sense and how to store a value.",
        "An integer is a whole number, such as 12. A float is a number with a decimal point, such as 12.5. A string is text inside quotes. A boolean is one of two values: True or False.",
        "The spelling and capitalisation of True and False matter. They are Python values, not strings, so they do not use quotation marks.",
      ],
    },
    {
      id: "example",
      type: "code",
      title: "Four values, four types",
      introduction: "Read each assignment and identify its type before running the program.",
      code: 'age = 12\nheight = 1.55\nlanguage = "Python"\nis_learning = True\nprint(age)\nprint(height)\nprint(language)\nprint(is_learning)',
      explanation: [
        "age is an integer because 12 is a whole number.",
        "height is a float because 1.55 has a decimal point.",
        "language is a string because Python is inside quotes.",
        "is_learning is a boolean because True is one of Python's two boolean values.",
      ],
      expectedOutput: "12\n1.55\nPython\nTrue",
      canTrace: true,
    },
    {
      id: "example-2",
      type: "code",
      title: "Quotes change the type",
      introduction: "These values may look similar in the output, but their types are different.",
      code: 'number = 7\ntext = "7"\nprint(number)\nprint(text)',
      explanation: [
        "number is an integer because 7 has no quotes.",
        'text is a string because "7" has quotes, even though it contains a digit.',
        "The output looks alike because print displays the value, not its type. The next lesson shows how to check the type explicitly.",
      ],
      expectedOutput: "7\n7",
      canTrace: true,
    },
    {
      id: "predict",
      type: "predict",
      title: "Predict boolean output",
      prompt: "What will this program print?",
      code: "is_ready = True\nis_finished = False\nprint(is_ready)\nprint(is_finished)",
      options: [
        {
          id: "a",
          text: "True\nFalse",
          feedback:
            "Correct. The variables contain the two boolean values, and print displays them.",
        },
        {
          id: "b",
          text: '"True"\n"False"',
          feedback:
            "There are no quotation marks in the values, so they are booleans rather than strings. The quotes do not appear in output.",
        },
        {
          id: "c",
          text: "yes\nno",
          feedback: "Python's boolean values are written True and False, not yes and no.",
        },
      ],
      answerId: "a",
      hint: "Look at the exact values assigned to the two variables.",
      solution: "True\nFalse",
      explanation:
        "Booleans use the capitalised Python values True and False, and print() displays those words.",
    },
    {
      id: "check",
      type: "check",
      title: "Identify the type",
      prompt: "Which value is a string?",
      options: [
        {
          id: "a",
          text: '"42"',
          feedback:
            "Correct. Quotation marks make this text, even though the text contains digits.",
        },
        {
          id: "b",
          text: "42",
          feedback: "42 has no decimal point or quotes, so it is an integer.",
        },
        {
          id: "c",
          text: "True",
          feedback: 'True is a boolean. To make it a string, you would need to write "True".',
        },
      ],
      answerId: "a",
      hint: "Strings are marked by quotation marks.",
      solution: '"42"',
      explanation:
        "The type is determined by how the value is written, not just by the characters you see.",
    },
    {
      id: "try",
      type: "try",
      title: "Create four kinds of values",
      prompt:
        'Create age = 16, height = 1.7, language = "Python", and is_learning = True. Print each value on its own line. Write all eight lines yourself.',
      starterCode: "",
      placeholder: "# Create four variables\n# Then print each one on its own line",
      syntaxReference:
        'whole_number = 10\ndecimal_number = 2.5\ntext = "words"\nflag = True\nprint(whole_number)',
      tests:
        'assert __user_globals["age"] == 16 and type(__user_globals["age"]) is int, "age should be the integer 16"\nassert __user_globals["height"] == 1.7, "height should be the float 1.7"\nassert __user_globals["language"] == "Python", "language should be the string Python"\nassert __user_globals["is_learning"] is True, "is_learning should be True"\nassert __captured_output.strip().splitlines() == ["16", "1.7", "Python", "True"], "Print the four values in order"',
      hint: "Use no quotes for the numbers or True. Put quotes only around Python.",
      solution:
        'age = 16\nheight = 1.7\nlanguage = "Python"\nis_learning = True\nprint(age)\nprint(height)\nprint(language)\nprint(is_learning)',
      explanation:
        "The four assignments create an integer, a float, a string, and a boolean. The print calls display them in order.",
      expectedOutput: "16\n1.7\nPython\nTrue",
    },
    {
      id: "recap",
      type: "recap",
      title: "Four building blocks",
      points: [
        "Integers are whole numbers; floats have decimal points.",
        "Strings are text inside quotation marks.",
        "Booleans are exactly True or False.",
        "Quotes can make a number-looking value into a string.",
      ],
    },
  ],
};
