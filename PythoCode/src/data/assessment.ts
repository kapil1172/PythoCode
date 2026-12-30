import { AUTHORED_LESSONS } from "./curriculum";
import type { CheckStep, QuestionOption, TryStep } from "./lesson-types";

interface AssessmentBase {
  id: string;
  lessonId: string;
  prompt: string;
  hint: string;
  solution: string;
  explanation: string;
}

export interface AssessmentChoice extends AssessmentBase {
  kind: "choice";
  options: QuestionOption[];
  answerId: string;
}

export interface AssessmentCode extends AssessmentBase {
  kind: "code";
  tests: string;
  starterCode: string;
  placeholder?: string;
  syntaxReference?: string;
  expectedOutput?: string;
}

export type AssessmentQuestion = AssessmentChoice | AssessmentCode;

type OptionTuple = [id: string, text: string, feedback: string];

function choice(
  id: string,
  lessonId: string,
  prompt: string,
  options: OptionTuple[],
  answerId: string,
  hint: string,
  explanation: string,
): AssessmentChoice {
  const answer = options.find(([optionId]) => optionId === answerId);
  return {
    id,
    lessonId,
    kind: "choice",
    prompt,
    options: options.map(([optionId, text, feedback]) => ({ id: optionId, text, feedback })),
    answerId,
    hint,
    solution: answer?.[1] ?? answerId,
    explanation,
  };
}

function code(
  id: string,
  lessonId: string,
  prompt: string,
  tests: string,
  hint: string,
  solution: string,
  explanation: string,
  details: Partial<
    Pick<AssessmentCode, "placeholder" | "syntaxReference" | "expectedOutput" | "starterCode">
  >,
): AssessmentCode {
  return {
    id,
    lessonId,
    kind: "code",
    prompt,
    tests,
    hint,
    solution,
    explanation,
    starterCode: details.starterCode ?? "",
    ...(details.placeholder ? { placeholder: details.placeholder } : {}),
    ...(details.syntaxReference ? { syntaxReference: details.syntaxReference } : {}),
    ...(details.expectedOutput ? { expectedOutput: details.expectedOutput } : {}),
  };
}

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // Level 1
  choice(
    "l1-1-a",
    "l1-1",
    "Which statement best describes a program?",
    [
      [
        "a",
        "A set of instructions a computer can follow",
        "Correct. A program is a precise set of instructions.",
      ],
      ["b", "A physical part of the computer", "That describes hardware, not a program."],
      [
        "c",
        "A guess about what a computer might do",
        "Programs must be precise instructions, not guesses.",
      ],
    ],
    "a",
    "Think about what you have been writing in the editor.",
    "A program is a sequence of precise instructions that a computer follows.",
  ),
  choice(
    "l1-1-b",
    "l1-1",
    "In what order does Python run the lines of a program?",
    [
      ["a", "From top to bottom", "Correct. Python starts at the first line and works down."],
      ["b", "From bottom to top", "Python does not start at the end of the file."],
      ["c", "In random order each time", "Python follows the written order of instructions."],
    ],
    "a",
    "Think about the two-print example from the lesson.",
    "Python runs instructions one by one, starting at the top of the program.",
  ),

  choice(
    "l1-2-a",
    "l1-2",
    'What does print("Hello") display?',
    [
      ["a", "Hello", "Correct. print displays the text without the quotation marks."],
      [
        "b",
        '"Hello" with the quote marks',
        "Quotation marks tell Python the text is a string; they are not printed.",
      ],
      [
        "c",
        "The word print followed by Hello",
        "print is the instruction, not part of the output.",
      ],
    ],
    "a",
    "Quotation marks mark where the text starts and ends.",
    "print shows the value inside the parentheses in the output.",
  ),
  code(
    "l1-2-b",
    "l1-2",
    "Write a program that prints exactly: Testing",
    'assert __captured_output.strip() == "Testing", "Print exactly: Testing"',
    "Use print() with Testing inside quotation marks.",
    'print("Testing")',
    "print() displays the text given to it.",
    { placeholder: "# Use print()", syntaxReference: 'print("text")', expectedOutput: "Testing" },
  ),

  choice(
    "l1-3-a",
    "l1-3",
    "Which line is a comment in Python?",
    [
      ["a", "# this is a note", "Correct. A comment starts with #."],
      [
        "b",
        "// this is a note",
        "Double slashes are comments in some other languages, not Python.",
      ],
      [
        "c",
        "print(# this is a note)",
        "That puts a # inside a print call, which is not a comment line.",
      ],
    ],
    "a",
    "Look for the symbol a comment starts with.",
    "Python comments begin with # and are ignored when the program runs.",
  ),
  choice(
    "l1-3-b",
    "l1-3",
    "What does Python do with a comment?",
    [
      [
        "a",
        "Ignores it when running the program",
        "Correct. Comments are for people reading the code.",
      ],
      ["b", "Prints it in the output", "Only print() displays output; comments are skipped."],
      ["c", "Raises an error", "Comments are valid Python syntax."],
    ],
    "a",
    "Think about who benefits from a comment.",
    "Comments explain code to humans and have no effect when Python runs.",
  ),

  choice(
    "l1-4-a",
    "l1-4",
    'Which line creates a variable named city with the value "Paris"?',
    [
      [
        "a",
        'city = "Paris"',
        "Correct. The variable name is on the left of = and the value on the right.",
      ],
      ["b", '"Paris" = city', "The variable name must be on the left side of =."],
      ["c", 'city == "Paris"', "== compares two values; it does not create a variable."],
    ],
    "a",
    "A single = is used to assign a value.",
    "Assignment uses =, with the variable name on the left.",
  ),
  code(
    "l1-4-b",
    "l1-4",
    "Create a variable score with the value 42 and print it.",
    'assert __user_globals["score"] == 42, "score should be 42"\nassert __captured_output.strip() == "42", "Print the score variable"',
    "Create score = 42, then print(score).",
    "score = 42\nprint(score)",
    "A variable stores a value that you can use later.",
    {
      placeholder: "# Create score\n# Print it",
      syntaxReference: "score = 10\nprint(score)",
      expectedOutput: "42",
    },
  ),

  choice(
    "l1-5-a",
    "l1-5",
    "Which is a valid Python variable name?",
    [
      [
        "a",
        "total_score",
        "Correct. Letters, digits, and underscores work as long as it does not start with a digit.",
      ],
      ["b", "2nd_place", "A variable name cannot start with a digit."],
      ["c", "total score", "Spaces are not allowed in variable names."],
    ],
    "a",
    "Variable names cannot contain spaces or start with a number.",
    "Use underscores between words and never start a name with a digit.",
  ),
  choice(
    "l1-5-b",
    "l1-5",
    'After fruit = "apple", which line prints apple?',
    [
      ["a", "print(fruit)", "Correct. Using the name without quotes prints its value."],
      ["b", 'print("fruit")', "Quotes make it the literal word fruit, not the variable's value."],
      ["c", "print(fruit())", "A variable is not called like a function."],
    ],
    "a",
    "Use the variable name without quotation marks.",
    "Writing a variable name without quotes uses the value stored inside it.",
  ),

  choice(
    "l1-6-a",
    "l1-6",
    "Which value is a float?",
    [
      ["a", "3.5", "Correct. A float is a number with a decimal point."],
      ["b", "3", "A number without a decimal point is an int."],
      ["c", '"3.5"', "Quotation marks make this a string, not a number."],
    ],
    "a",
    "Look for a decimal point without quotation marks.",
    "Floats are numbers with a decimal point; ints are whole numbers.",
  ),
  code(
    "l1-6-b",
    "l1-6",
    'Create price = 4.5, label = "book", and in_stock = True. Print each value on its own line in that order.',
    'assert __user_globals["price"] == 4.5, "price should be 4.5"\nassert __user_globals["label"] == "book" and type(__user_globals["label"]) is str, "label should be the string book"\nassert __user_globals["in_stock"] is True, "in_stock should be True"\nassert __captured_output.strip().splitlines() == ["4.5", "book", "True"], "Print price, label, and in_stock in order"',
    "Use no quotes for 4.5 or True, and quotes around book.",
    'price = 4.5\nlabel = "book"\nin_stock = True\nprint(price)\nprint(label)\nprint(in_stock)',
    "Numbers and booleans are written without quotes; strings need quotes.",
    {
      placeholder: "# Create three variables\n# Print each on its own line",
      syntaxReference: 'count = 3\nratio = 1.5\ntext = "words"\nready = True',
      expectedOutput: "4.5\nbook\nTrue",
    },
  ),

  choice(
    "l1-7-a",
    "l1-7",
    "What does type(7) return?",
    [
      ["a", "<class 'int'>", "Correct. 7 is an integer."],
      ["b", "<class 'str'>", "7 has no quotes, so it is not a string."],
      ["c", "7", "type() returns the kind of value, not the value itself."],
    ],
    "a",
    "7 is a whole number with no decimal point.",
    "type(7) reports that the value belongs to the int class.",
  ),
  code(
    "l1-7-b",
    "l1-7",
    'Create value = "hello" and print its type.',
    'assert __captured_output.strip() == "<class \'str\'>", "Print type(value) for the string hello"',
    "Use print(type(value)).",
    'value = "hello"\nprint(type(value))',
    "type() reveals the kind of value stored in the variable.",
    {
      placeholder: "# Create value\n# Print its type",
      syntaxReference: "print(type(value))",
      expectedOutput: "<class 'str'>",
    },
  ),

  choice(
    "l1-8-a",
    "l1-8",
    "What does a NameError usually mean?",
    [
      [
        "a",
        "A name is used before it exists or is misspelled",
        "Correct. Python cannot find that variable name.",
      ],
      [
        "b",
        "The computer is offline",
        "NameError is about Python not recognising a name in your code.",
      ],
      ["c", "The program is too long", "Length does not cause NameError."],
    ],
    "a",
    "Think about the greeting example where the variable was created after it was used.",
    "NameError means the name being used has not been given a value yet, or is spelled differently.",
  ),
  code(
    "l1-8-b",
    "l1-8",
    "Fix this program so it prints Ready.",
    'assert __user_globals["status"] == "Ready", "status should be Ready"\nassert __captured_output.strip() == "Ready", "Print Ready"',
    "Move the assignment above the print call.",
    'status = "Ready"\nprint(status)',
    "The variable must exist before print can read its value.",
    {
      starterCode: 'print(status)\nstatus = "Ready"',
      placeholder: "# Repair the line order",
      syntaxReference: 'name = "value"\nprint(name)',
      expectedOutput: "Ready",
    },
  ),

  choice(
    "l1-9-a",
    "l1-9",
    "Which program prints Python and 9 on separate lines, in that order?",
    [
      [
        "a",
        'course = "Python"\ncompleted = 9\nprint(course)\nprint(completed)',
        "Correct. Two print calls produce two lines in order.",
      ],
      [
        "b",
        'course = "Python"\ncompleted = 9\nprint(course, completed)',
        "One print call with two values puts them on the same line.",
      ],
      [
        "c",
        'completed = 9\ncourse = "Python"\nprint(completed)\nprint(course)',
        "This prints 9 before Python.",
      ],
    ],
    "a",
    "You need one print call per line.",
    "Separate print() calls create separate output lines.",
  ),
  code(
    "l1-9-b",
    "l1-9",
    'Create language = "Python" and version = 3. Add a comment, then print each variable on its own line.',
    'assert __user_globals["language"] == "Python", "language should be Python"\nassert __user_globals["version"] == 3, "version should be 3"\nassert "#" in __user_code, "Include a comment"\nassert __captured_output.strip().splitlines() == ["Python", "3"], "Print language then version"',
    "Use two assignments, a # comment, and two print calls.",
    '# Review\nlanguage = "Python"\nversion = 3\nprint(language)\nprint(version)',
    "A short review program combines variables, a comment, and printing.",
    {
      placeholder: "# Add a comment\n# Create the variables\n# Print them in order",
      syntaxReference: '# comment\nname = "Python"\nnumber = 3\nprint(name)',
      expectedOutput: "Python\n3",
    },
  ),

  // Level 2
  choice(
    "l2-1-a",
    "l2-1",
    'What does this program print?\nscore = 40\nif score >= 50:\n    print("Pass")\nprint("Done")',
    [
      ["a", "Done", "Correct. The condition is False, so only the unindented print runs."],
      ["b", "Pass\nDone", "40 is less than 50, so the if block is skipped."],
      ["c", "Pass", "The condition is False and the final print always runs."],
    ],
    "a",
    "Check 40 >= 50 and notice which print is indented.",
    "Only the indented block depends on the condition.",
  ),
  code(
    "l2-1-b",
    "l2-1",
    "Create points = 12. If points is at least 10, print exactly: Great job",
    'assert __user_globals["points"] == 12, "points should be 12"\nassert "if" in __user_code, "Use an if statement"\nassert __captured_output.strip() == "Great job", "Print Great job when points is at least 10"',
    "Use if points >= 10: and indent the print line.",
    'points = 12\nif points >= 10:\n    print("Great job")',
    "A true condition runs the indented block.",
    {
      placeholder: "# Create points\n# Add an if statement",
      syntaxReference: 'if points >= 10:\n    print("Great job")',
      expectedOutput: "Great job",
    },
  ),

  choice(
    "l2-2-a",
    "l2-2",
    'What does this program print?\nnumber = 0\nif number > 0:\n    print("Positive")\nelif number < 0:\n    print("Negative")\nelse:\n    print("Zero")',
    [
      ["a", "Zero", "Correct. Neither comparison is True for 0, so else runs."],
      ["b", "Positive", "0 is not greater than 0."],
      ["c", "Negative\nZero", "Only one branch runs, and 0 is not less than 0."],
    ],
    "a",
    "Test both conditions with number equal to 0.",
    "When every earlier condition is False, the else branch runs.",
  ),
  code(
    "l2-2-b",
    "l2-2",
    "Create age = 15. Print Adult if age is 18 or more, Teen if age is 13 or more, otherwise Child.",
    'assert __user_globals["age"] == 15, "age should be 15"\nassert "elif" in __user_code and "else" in __user_code, "Use if, elif, and else"\nassert __captured_output.strip() == "Teen", "Print Teen for age 15"',
    "Check age >= 18, then elif age >= 13, then else.",
    'age = 15\nif age >= 18:\n    print("Adult")\nelif age >= 13:\n    print("Teen")\nelse:\n    print("Child")',
    "The first True branch in the chain runs.",
    {
      placeholder: "# Create age\n# Use if, elif, else",
      syntaxReference:
        'if age >= 18:\n    print("Adult")\nelif age >= 13:\n    print("Teen")\nelse:\n    print("Child")',
      expectedOutput: "Teen",
    },
  ),

  choice(
    "l2-3-a",
    "l2-3",
    'What does this program print?\nage = 20\nif age >= 18:\n    if age >= 65:\n        print("Senior")\n    else:\n        print("Adult")',
    [
      ["a", "Adult", "Correct. The outer condition is True and the inner condition is False."],
      ["b", "Senior", "20 is not 65 or more."],
      [
        "c",
        "Nothing is printed",
        "The outer condition is True, so Python enters the block and runs the inner else.",
      ],
    ],
    "a",
    "Check the outer condition, then the inner one.",
    "Inner else runs when the inner condition is False and the outer block was entered.",
  ),
  code(
    "l2-3-b",
    "l2-3",
    "Create logged_in = True and is_admin = False. If logged_in, then if is_admin print Admin panel, otherwise print User dashboard. If logged_in is False, print Please log in.",
    'assert __user_globals["logged_in"] is True and __user_globals["is_admin"] is False, "Set logged_in = True and is_admin = False"\nassert __user_code.count("if") >= 2, "Use a nested if"\nassert __captured_output.strip() == "User dashboard", "Print User dashboard"',
    "Indent the inner if and its else inside the outer if block.",
    'logged_in = True\nis_admin = False\nif logged_in:\n    if is_admin:\n        print("Admin panel")\n    else:\n        print("User dashboard")\nelse:\n    print("Please log in")',
    "The inner else prints User dashboard when the user is logged in but not an admin.",
    {
      placeholder: "# Set both variables\n# Nest an if inside if logged_in:",
      syntaxReference:
        "if logged_in:\n    if is_admin:\n        ...\n    else:\n        ...\nelse:\n    ...",
      expectedOutput: "User dashboard",
    },
  ),

  choice(
    "l2-4-a",
    "l2-4",
    "What does print(True and False) display?",
    [
      ["a", "False", "Correct. and needs both sides to be True."],
      ["b", "True", "One side is False, so the and expression is False."],
      ["c", "An error", "True and False are valid boolean values."],
    ],
    "a",
    "and requires both operands to be True.",
    "True and False is False because and requires both sides to be True.",
  ),
  code(
    "l2-4-b",
    "l2-4",
    "Create x = 4 and y = 9. Print the result of x < y and y == 9.",
    'assert __user_globals["x"] == 4 and __user_globals["y"] == 9, "Create x = 4 and y = 9"\nassert "and" in __user_code, "Use and"\nassert __captured_output.strip() == "True", "Both comparisons are True"',
    "Use print(x < y and y == 9).",
    "x = 4\ny = 9\nprint(x < y and y == 9)",
    "Both comparisons are True, so their and combination is True.",
    {
      placeholder: "# Create x and y\n# Print the combined check",
      syntaxReference: "print(x < y and y == 9)",
      expectedOutput: "True",
    },
  ),

  choice(
    "l2-5-a",
    "l2-5",
    "Which condition is True when age is 16?",
    [
      ["a", "age >= 13 and age <= 19", "Correct. 16 is at least 13 and at most 19."],
      ["b", "age > 18 or age < 10", "16 is neither over 18 nor under 10."],
      ["c", "not age >= 13", "16 is at least 13, so this is False."],
    ],
    "a",
    "Test each option with age = 16.",
    "Both comparisons hold, so the and condition is True.",
  ),
  code(
    "l2-5-b",
    "l2-5",
    'Create username = "sam" and password = "open". If username is not empty and password equals "open", print Access granted; otherwise print Access denied.',
    'assert __user_globals["username"] == "sam" and __user_globals["password"] == "open", "Set username to sam and password to open"\nassert "and" in __user_code, "Combine checks with and"\nassert __captured_output.strip() == "Access granted", "Print Access granted"',
    'Use if username != "" and password == "open":',
    'username = "sam"\npassword = "open"\nif username != "" and password == "open":\n    print("Access granted")\nelse:\n    print("Access denied")',
    "Both checks are True, so the combined condition is True.",
    {
      placeholder: "# Create username and password\n# Combine checks with and",
      syntaxReference: 'if username != "" and password == "open":\n    print("Access granted")',
      expectedOutput: "Access granted",
    },
  ),

  choice(
    "l2-6-a",
    "l2-6",
    "With these rules: total >= 100 gives a 20 discount, total >= 50 gives a 10 discount, otherwise 0. What is printed for total = 50?",
    [
      ["a", "40", "Correct. 50 meets the second rule, so the discount is 10 and 50 - 10 = 40."],
      ["b", "30", "That discount is 20, which requires a total of at least 100."],
      ["c", "50", "The total of 50 does qualify for the 10 discount."],
    ],
    "a",
    "Check total >= 100 first, then total >= 50.",
    "The >= boundary is included, so 50 gets the 10 discount.",
  ),
  code(
    "l2-6-b",
    "l2-6",
    "Create balance = 30 and price = 25. If balance is at least price, print Purchased; otherwise print Not enough.",
    'assert __user_globals["balance"] == 30 and __user_globals["price"] == 25, "Create balance = 30 and price = 25"\nassert "else" in __user_code, "Use an else branch"\nassert __captured_output.strip() == "Purchased", "Print Purchased"',
    "Compare balance >= price in an if statement.",
    'balance = 30\nprice = 25\nif balance >= price:\n    print("Purchased")\nelse:\n    print("Not enough")',
    "30 >= 25 is True, so the purchase succeeds.",
    {
      placeholder: "# Create balance and price\n# Decide with if / else",
      syntaxReference:
        'if balance >= price:\n    print("Purchased")\nelse:\n    print("Not enough")',
      expectedOutput: "Purchased",
    },
  ),

  choice(
    "l2-7-a",
    "l2-7",
    'What does this program print?\nscore = 65\nbonus = True\nif score >= 50 and bonus:\n    print("Passed with bonus")\nelif score >= 50:\n    print("Passed")\nelse:\n    print("Try again")',
    [
      ["a", "Passed with bonus", "Correct. Both score >= 50 and bonus are True."],
      ["b", "Passed", "The elif is skipped because the first condition is True."],
      ["c", "Try again", "65 is at least 50, so the else does not run."],
    ],
    "a",
    "Evaluate the first compound condition.",
    "The first True branch in the chain is the one that runs.",
  ),
  code(
    "l2-7-b",
    "l2-7",
    "Create score = 85. Print Excellent if score is 90 or more, Good if 70 or more, Needs practice if 50 or more, otherwise Try again.",
    'assert __user_globals["score"] == 85, "score should be 85"\nassert __user_code.count("elif") >= 2, "Use two elif branches"\nassert __captured_output.strip() == "Good", "Print Good for score 85"',
    "Check 90 first, then 70, then 50.",
    'score = 85\nif score >= 90:\n    print("Excellent")\nelif score >= 70:\n    print("Good")\nelif score >= 50:\n    print("Needs practice")\nelse:\n    print("Try again")',
    "85 fails the 90 check but passes the 70 check, so Good is printed.",
    {
      placeholder: "# Create score\n# Use if, elif, elif, else",
      syntaxReference:
        "if score >= 90:\n    ...\nelif score >= 70:\n    ...\nelif score >= 50:\n    ...\nelse:\n    ...",
      expectedOutput: "Good",
    },
  ),
];

export function questionsForLesson(lessonId: string): AssessmentQuestion[] {
  return ASSESSMENT_QUESTIONS.filter((question) => question.lessonId === lessonId);
}

/**
 * One question per authored lesson in curriculum order, alternating between
 * concept checks and coding tasks so the placement test covers both.
 */
export function placementQuestions(): AssessmentQuestion[] {
  const result: AssessmentQuestion[] = [];
  AUTHORED_LESSONS.forEach((lesson, index) => {
    const questions = questionsForLesson(lesson.id);
    if (questions.length === 0) return;
    const preferCode = index % 2 === 1;
    const picked = preferCode
      ? ([...questions].reverse().find((question) => question.kind === "code") ?? questions[0])
      : (questions.find((question) => question.kind === "choice") ?? questions[0]);
    if (picked) result.push(picked);
  });
  return result;
}

export function assessmentQuestionId(question: AssessmentQuestion): string {
  return `${question.lessonId}:assess-${question.id}`;
}

/** Map an assessment question into the lesson step shape so practice and revision can reuse the same UI. */
export function toPracticeStep(question: AssessmentQuestion): CheckStep | TryStep {
  const stepId = `assess-${question.id}`;
  if (question.kind === "choice") {
    return {
      id: stepId,
      type: "check",
      title: "Check your understanding",
      prompt: question.prompt,
      options: question.options,
      answerId: question.answerId,
      hint: question.hint,
      solution: question.solution,
      explanation: question.explanation,
    };
  }
  return {
    id: stepId,
    type: "try",
    title: "Write the code",
    prompt: question.prompt,
    starterCode: question.starterCode,
    ...(question.placeholder ? { placeholder: question.placeholder } : {}),
    ...(question.syntaxReference ? { syntaxReference: question.syntaxReference } : {}),
    tests: question.tests,
    hint: question.hint,
    solution: question.solution,
    explanation: question.explanation,
    ...(question.expectedOutput ? { expectedOutput: question.expectedOutput } : {}),
  };
}
