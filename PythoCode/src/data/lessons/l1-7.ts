import type { Lesson } from "../lesson-types";

export const lesson: Lesson = {
  id: "l1-7",
  levelId: "level-1",
  title: "Checking types with type()",
  description: "Ask Python what kind of value you have and read the answer it gives.",
  estimatedMinutes: 8,
  steps: [
    {
      id: "explain",
      type: "explain",
      title: "Ask Python about a value",
      paragraphs: [
        "type() is a built-in function that tells you the type of a value. Built-in means Python provides it for you; you do not need to create it yourself.",
        "The answer is displayed as something like <class 'int'>. The word class is Python's way of describing a type; int means integer, float means a decimal number, str means string, and bool means boolean.",
        "Checking types is especially useful when a program behaves differently from what you expected. It can reveal that a number was actually written as a string.",
      ],
    },
    {
      id: "example",
      type: "code",
      title: "Check a value directly",
      introduction: "Run each line and compare the type names with the values inside type().",
      code: 'print(type(42))\nprint(type(3.14))\nprint(type("hello"))\nprint(type(True))',
      explanation: [
        "42 is an int, short for integer.",
        "3.14 is a float because it has a decimal point.",
        "hello is a str, short for string, because it is inside quotes.",
        "True is a bool, short for boolean.",
      ],
      expectedOutput: "<class 'int'>\n<class 'float'>\n<class 'str'>\n<class 'bool'>",
      canTrace: true,
    },
    {
      id: "example-2",
      type: "code",
      title: "Check a variable's value",
      introduction:
        "type() can receive a variable. It reports the type of the value that the variable refers to.",
      code: 'score = 10\nscore_text = "10"\nprint(type(score))\nprint(type(score_text))',
      explanation: [
        "score contains an integer, so type(score) reports int.",
        "score_text contains a string, so type(score_text) reports str.",
        "The variable name itself is not the type; the value stored under it determines the answer.",
      ],
      expectedOutput: "<class 'int'>\n<class 'str'>",
      canTrace: true,
    },
    {
      id: "predict",
      type: "predict",
      title: "Which type will Python report?",
      prompt: "What will this program print?",
      code: "value = 2.5\nprint(type(value))",
      options: [
        {
          id: "a",
          text: "<class 'float'>",
          feedback: "Correct. The decimal point makes 2.5 a float.",
        },
        {
          id: "b",
          text: "<class 'int'>",
          feedback: "An int is a whole number. The decimal point in 2.5 makes it a float.",
        },
        {
          id: "c",
          text: "<class 'str'>",
          feedback:
            "There are no quotation marks around 2.5, so it is a number rather than a string.",
        },
      ],
      answerId: "a",
      hint: "Look for a decimal point and for quotation marks.",
      solution: "<class 'float'>",
      explanation:
        "type() examines the value stored in value and reports float because 2.5 has a decimal point.",
    },
    {
      id: "check",
      type: "check",
      title: "Read a type result",
      prompt: "What does <class 'str'> tell you?",
      options: [
        {
          id: "a",
          text: "The value is a string, which means text",
          feedback: "Correct. str is Python's abbreviated name for the string type.",
        },
        {
          id: "b",
          text: "The value is a whole number",
          feedback: "A whole number has type int. str means string.",
        },
        {
          id: "c",
          text: "The program has a syntax error",
          feedback: "This is a normal type() result, not an error message.",
        },
      ],
      answerId: "a",
      hint: "str is short for the type used for text.",
      solution: "The value is a string, which means text",
      explanation:
        "type() reports str for text values, whether they contain letters, digits, or spaces.",
    },
    {
      id: "try",
      type: "try",
      title: "Check your own value",
      prompt:
        "Create value = 3.14 and print its type. The output should be <class 'float'>. Type both lines yourself.",
      starterCode: "",
      placeholder: "# Create value with a decimal number\n# Print its type",
      syntaxReference: "print(type(value))",
      tests:
        'assert __captured_output.strip() == "<class \'float\'>", "Print type(value) for a float value"',
      hint: "Use print(type(value)) with value set to a number containing a decimal point.",
      solution: "value = 3.14\nprint(type(value))",
      explanation:
        "type() looks at the value 3.14 and reports float. The print() call displays that result.",
      expectedOutput: "<class 'float'>",
    },
    {
      id: "recap",
      type: "recap",
      title: "Types explain behaviour",
      points: [
        "type() is a built-in function that reports a value's type.",
        "int, float, str, and bool are the four type names from this level.",
        "A variable's type comes from the value it refers to.",
        "Checking types can explain surprising program behaviour.",
      ],
    },
  ],
};
