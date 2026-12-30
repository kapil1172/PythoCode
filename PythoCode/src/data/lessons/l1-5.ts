import type { Lesson } from "../lesson-types";

export const lesson: Lesson = {
  id: "l1-5",
  levelId: "level-1",
  title: "Naming variables",
  description: "Choose valid, descriptive names that make your programs easier to read.",
  estimatedMinutes: 7,
  steps: [
    {
      id: "explain",
      type: "explain",
      title: "Names are instructions for readers too",
      paragraphs: [
        "A good variable name explains what its value represents. total_score is easier to understand than x when a program grows beyond a few lines.",
        "Python names can contain letters, digits, and underscores, but they cannot start with a digit. Names are case-sensitive, so user_name and User_name are different variables.",
        "A common Python style is snake_case: lowercase words separated by underscores. Avoid spaces and Python's reserved words, such as print, which already have a job in the language.",
      ],
    },
    {
      id: "example",
      type: "code",
      title: "Descriptive snake_case names",
      introduction: "These names make the values easy to identify when they are used later.",
      code: 'first_name = "Grace"\nlesson_count = 3\nprint(first_name)\nprint(lesson_count)',
      explanation: [
        "first_name describes a person's first name and uses an underscore instead of a space.",
        "lesson_count describes a number of lessons.",
        "The names are lowercase and contain no spaces or starting digits.",
      ],
      expectedOutput: "Grace\n3",
      canTrace: true,
    },
    {
      id: "example-2",
      type: "code",
      title: "Case matters",
      introduction:
        "Python treats these as two different names because their capital letters differ.",
      code: "score = 8\nScore = 12\nprint(score)\nprint(Score)",
      explanation: [
        "score and Score are separate variables.",
        "The lowercase name still holds 8; the capitalised name holds 12.",
        "Using consistent snake_case helps prevent accidental mix-ups.",
      ],
      expectedOutput: "8\n12",
      canTrace: true,
    },
    {
      id: "predict",
      type: "predict",
      title: "Which name is being used?",
      prompt: "What will this program print?",
      code: 'user_name = "Lin"\nUser_name = "Sam"\nprint(user_name)',
      options: [
        {
          id: "a",
          text: "Lin",
          feedback:
            "Correct. The lowercase user_name refers to Lin; capitalisation makes the other name different.",
        },
        {
          id: "b",
          text: "Sam",
          feedback:
            "Sam belongs to User_name with a capital U, not the lowercase name used in print().",
        },
        {
          id: "c",
          text: "Lin\nSam",
          feedback:
            "Only user_name is printed. The other variable is never used in a print instruction.",
        },
      ],
      answerId: "a",
      hint: "Compare the capital letters in the assignment and in print().",
      solution: "Lin",
      explanation:
        "Python names are case-sensitive, so the exact spelling and capitalisation must match.",
    },
    {
      id: "check",
      type: "check",
      title: "Choose a valid name",
      prompt: "Which name follows Python's variable naming rules?",
      options: [
        {
          id: "a",
          text: "favorite_color",
          feedback:
            "Correct. It uses lowercase letters and an underscore, and it describes the value.",
        },
        {
          id: "b",
          text: "2nd_color",
          feedback:
            "A variable name cannot start with a digit. Put the digit elsewhere, such as color2.",
        },
        {
          id: "c",
          text: "favorite color",
          feedback:
            "Spaces are not allowed inside a variable name. Use an underscore: favorite_color.",
        },
      ],
      answerId: "a",
      hint: "Look for a name with no spaces and no digit at the beginning.",
      solution: "favorite_color",
      explanation: "snake_case names are readable and follow the common Python convention.",
    },
    {
      id: "try",
      type: "try",
      title: "Name a value clearly",
      prompt:
        "Create favorite_language with the value Python, then print it. Type both lines yourself.",
      starterCode: "",
      placeholder: "# Create favorite_language\n# Then print it",
      syntaxReference: 'my_variable = "value"\nprint(my_variable)',
      tests:
        'assert __user_globals["favorite_language"] == "Python", "favorite_language should contain Python"\nassert __captured_output.strip() == "Python", "Print favorite_language"',
      hint: "Use an underscore between favorite and language, and keep the spelling identical in both lines.",
      solution: 'favorite_language = "Python"\nprint(favorite_language)',
      explanation:
        "The name describes the value, follows snake_case, and is spelled consistently when it is used.",
      expectedOutput: "Python",
    },
    {
      id: "recap",
      type: "recap",
      title: "Good names reduce confusion",
      points: [
        "Use descriptive names such as lesson_count.",
        "Names may contain letters, digits, and underscores, but cannot start with a digit.",
        "Python names are case-sensitive.",
        "snake_case uses lowercase words separated by underscores.",
      ],
    },
  ],
};
