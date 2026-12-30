import type { Lesson } from "../lesson-types";

const l2_1: Lesson = {
  id: "l2-1",
  levelId: "level-2",
  title: "if statements",
  description: "Let a program choose whether to run a block of code by testing a condition.",
  estimatedMinutes: 8,
  steps: [
    {
      id: "explain",
      type: "explain",
      title: "Run code only when a condition is true",
      paragraphs: [
        "An if statement asks a yes/no question. If the answer is True, Python runs the indented block below it. If the answer is False, Python skips that block.",
        "The condition is followed by a colon (:). The lines that belong to the if statement are indented by four spaces.",
        "Conditions use comparison operators such as == (equal to), != (not equal to), > (greater than), and <= (less than or equal to).",
      ],
    },
    {
      id: "example",
      type: "code",
      title: "A simple if statement",
      introduction:
        "Run this program. Since temperature is greater than 25, the indented line runs.",
      code: 'temperature = 30\nif temperature > 25:\n    print("It is hot")',
      explanation: [
        "temperature > 25 is True when temperature is 30.",
        "The colon starts the block that belongs to the if statement.",
        "The four-space indentation shows Python which line is inside the if.",
      ],
      expectedOutput: "It is hot",
      canTrace: true,
    },
    {
      id: "predict",
      type: "predict",
      title: "Predict what runs when the condition is false",
      prompt: "What will this program print?",
      code: 'score = 40\nif score >= 50:\n    print("Pass")\nprint("Done")',
      options: [
        {
          id: "a",
          text: "Done",
          feedback:
            "Correct. score >= 50 is False, so the indented print is skipped, but the final print still runs.",
        },
        {
          id: "b",
          text: "Pass\nDone",
          feedback:
            "score is 40, which is less than 50, so the condition is False and Pass is not printed.",
        },
        {
          id: "c",
          text: "Pass",
          feedback:
            "The condition is False, so nothing inside the if runs. Done runs because it is not indented.",
        },
      ],
      answerId: "a",
      hint: "Compare 40 with 50 first, then check which line is indented.",
      solution: "Done",
      explanation:
        "Only the indented line depends on the condition. The last print is outside the if, so it always runs.",
    },
    {
      id: "check",
      type: "check",
      title: "Remember the syntax",
      prompt: "What must come directly after the condition in an if statement?",
      options: [
        {
          id: "a",
          text: "A colon (:)",
          feedback: "Correct. The colon marks the start of the indented block.",
        },
        {
          id: "b",
          text: "A semicolon (;)",
          feedback: "Python uses a colon after an if condition, not a semicolon.",
        },
        {
          id: "c",
          text: "Nothing special",
          feedback: "Without the colon Python cannot tell where the condition ends.",
        },
      ],
      answerId: "a",
      hint: "Look back at the example: if temperature > 25___",
      solution: "A colon (:)",
      explanation: "An if statement has the shape: if condition: followed by an indented block.",
    },
    {
      id: "try",
      type: "try",
      title: "Write your first if statement",
      prompt:
        "Create a variable points with the value 12. If points is at least 10, print exactly: Great job. Type the code yourself and run it.",
      starterCode: "",
      placeholder: "# Create points\n# Add an if statement that prints Great job",
      syntaxReference: 'if value >= target:\n    print("message")',
      tests:
        'assert __user_globals["points"] == 12, "points should be 12"\nassert "if" in __user_code, "Use an if statement"\nassert __captured_output.strip() == "Great job", "Print Great job when points is at least 10"',
      hint: "Use if points >= 10: on its own line, then indent the print line by four spaces.",
      solution: 'points = 12\nif points >= 10:\n    print("Great job")',
      explanation: "points is 12, so the condition 12 >= 10 is True and the indented print runs.",
      expectedOutput: "Great job",
    },
    {
      id: "recap",
      type: "recap",
      title: "if statements in three rules",
      points: [
        "An if statement runs its indented block only when its condition is True.",
        "End the condition line with a colon (:).",
        "Indent the block with four spaces; unindented lines always run.",
        "Comparison operators like >=, >, ==, and != produce True or False.",
      ],
    },
  ],
};

const l2_2: Lesson = {
  id: "l2-2",
  levelId: "level-2",
  title: "elif and else",
  description: "Handle several possible outcomes by chaining conditions together.",
  estimatedMinutes: 8,
  steps: [
    {
      id: "explain",
      type: "explain",
      title: "Choose exactly one branch",
      paragraphs: [
        "An if statement can have an else block. The else block runs only when the if condition was False, and it does not need a condition of its own.",
        "When there are more than two possibilities, use elif (short for else if). Python checks each condition in order and runs the first branch that is True.",
        "Only one branch of an if / elif / else chain ever runs. Check the strictest or most specific conditions first.",
      ],
    },
    {
      id: "example",
      type: "code",
      title: "A grade with three branches",
      introduction:
        "Run this program and notice that only one print runs, even though there are three print statements.",
      code: 'score = 75\nif score >= 90:\n    print("A")\nelif score >= 70:\n    print("B")\nelse:\n    print("C")',
      explanation: [
        "score >= 90 is False, so Python moves to the elif.",
        "score >= 70 is True, so B is printed and the rest of the chain is skipped.",
        "The else only runs when every earlier condition was False.",
      ],
      expectedOutput: "B",
      canTrace: true,
    },
    {
      id: "predict",
      type: "predict",
      title: "Predict the branch",
      prompt: "What will this program print?",
      code: 'number = 0\nif number > 0:\n    print("Positive")\nelif number < 0:\n    print("Negative")\nelse:\n    print("Zero")',
      options: [
        {
          id: "a",
          text: "Zero",
          feedback:
            "Correct. 0 is neither greater than 0 nor less than 0, so the else branch runs.",
        },
        { id: "b", text: "Positive", feedback: "0 > 0 is False, so the first branch is skipped." },
        {
          id: "c",
          text: "Negative\nZero",
          feedback: "Only one branch runs, and 0 < 0 is False anyway.",
        },
      ],
      answerId: "a",
      hint: "Test both conditions with number equal to 0.",
      solution: "Zero",
      explanation:
        "Neither comparison is True for 0, so execution falls through to the else branch.",
    },
    {
      id: "check",
      type: "check",
      title: "How many branches run?",
      prompt:
        "In an if / elif / else chain where several conditions are True, how many branches run?",
      options: [
        {
          id: "a",
          text: "Exactly one: the first True branch",
          feedback: "Correct. Python stops checking after the first condition that is True.",
        },
        {
          id: "b",
          text: "All branches whose conditions are True",
          feedback: "Python does not continue checking once a branch runs.",
        },
        {
          id: "c",
          text: "None until the program ends",
          feedback: "The matching branch runs immediately, in order from top to bottom.",
        },
      ],
      answerId: "a",
      hint: "Think about the order Python follows from top to bottom.",
      solution: "Exactly one: the first True branch",
      explanation:
        "Order matters in an if / elif / else chain because the first True condition wins.",
    },
    {
      id: "try",
      type: "try",
      title: "Sort an age into a group",
      prompt:
        "Create age = 15. Print Adult if age is 18 or more, print Teen if age is 13 or more, otherwise print Child. Expected output: Teen.",
      starterCode: "",
      placeholder: "# Create age\n# Use if, elif, and else to print the right group",
      syntaxReference: "if condition:\n    ...\nelif other_condition:\n    ...\nelse:\n    ...",
      tests:
        'assert __user_globals["age"] == 15, "age should be 15"\nassert "elif" in __user_code and "else" in __user_code, "Use if, elif, and else"\nassert __captured_output.strip() == "Teen", "A 15-year-old should print Teen"',
      hint: "Check age >= 18 first, then age >= 13 with elif, then print Child in the else block.",
      solution:
        'age = 15\nif age >= 18:\n    print("Adult")\nelif age >= 13:\n    print("Teen")\nelse:\n    print("Child")',
      explanation:
        "age >= 18 is False, age >= 13 is True, so Python prints Teen and skips the else.",
      expectedOutput: "Teen",
    },
    {
      id: "recap",
      type: "recap",
      title: "Branching out",
      points: [
        "else runs when the matching if condition was False and needs no condition.",
        "elif lets you test more conditions in order.",
        "Only the first True branch in an if / elif / else chain runs.",
      ],
    },
  ],
};

const l2_3: Lesson = {
  id: "l2-3",
  levelId: "level-2",
  title: "Nested conditions",
  description: "Put one if statement inside another when a decision has two stages.",
  estimatedMinutes: 9,
  steps: [
    {
      id: "explain",
      type: "explain",
      title: "Conditions inside conditions",
      paragraphs: [
        "Sometimes a second question only matters after the first answer is yes. You can place an if statement inside another if block.",
        "Each level of nesting adds four more spaces of indentation. The inner block is indented eight spaces in total.",
        "Keep nesting shallow when you can. If the code becomes hard to read, combine conditions instead of piling up indentation.",
      ],
    },
    {
      id: "example",
      type: "code",
      title: "A ticket check in two stages",
      introduction:
        "First the program checks for a ticket. Only when that is true does it check the age.",
      code: 'has_ticket = True\nage = 14\nif has_ticket:\n    if age >= 16:\n        print("Adult ticket")\n    else:\n        print("Child ticket")\nelse:\n    print("No entry")',
      explanation: [
        "The outer condition has_ticket is True, so Python enters the outer block.",
        "Inside, age >= 16 is False, so the inner else prints Child ticket.",
        "If has_ticket were False, the inner code would never be checked at all.",
      ],
      expectedOutput: "Child ticket",
      canTrace: true,
    },
    {
      id: "predict",
      type: "predict",
      title: "Trace the nested branch",
      prompt: "What will this program print?",
      code: 'is_logged_in = False\nif is_logged_in:\n    if True:\n        print("Welcome back")\n    else:\n        print("Please log in")\nelse:\n    print("Guests cannot enter")',
      options: [
        {
          id: "a",
          text: "Guests cannot enter",
          feedback: "Correct. The outer condition is False, so the whole inner block is skipped.",
        },
        {
          id: "b",
          text: "Welcome back",
          feedback: "The inner condition is never reached because is_logged_in is False.",
        },
        {
          id: "c",
          text: "Please log in",
          feedback:
            "The inner else is inside the outer block, so it does not run when the outer condition is False.",
        },
      ],
      answerId: "a",
      hint: "Check the outer if condition first. If it is False, where does Python go?",
      solution: "Guests cannot enter",
      explanation:
        "An inner if and its else only exist inside the outer block. When the outer condition is False, execution jumps to the outer else.",
    },
    {
      id: "check",
      type: "check",
      title: "Count the indentation",
      prompt:
        "A line is inside an if statement that is itself inside another if statement. How many spaces should it be indented?",
      options: [
        {
          id: "a",
          text: "8 spaces (two levels of 4)",
          feedback: "Correct. Each nested block adds four spaces.",
        },
        {
          id: "b",
          text: "4 spaces",
          feedback: "Four spaces puts a line inside the outer block only.",
        },
        {
          id: "c",
          text: "2 spaces",
          feedback: "This course uses four spaces per indentation level.",
        },
      ],
      answerId: "a",
      hint: "Each if block adds one level of four spaces.",
      solution: "8 spaces (two levels of 4)",
      explanation:
        "Python uses indentation to show nesting, and this course consistently uses four spaces per level.",
    },
    {
      id: "try",
      type: "try",
      title: "Membership discount",
      prompt:
        "Create is_member = True and total = 80. If is_member is True, then: if total is at least 100 print 20% discount, otherwise print 10% discount. If is_member is False, print No discount. Expected output: 10% discount.",
      starterCode: "",
      placeholder: "# Create is_member and total\n# Nest an if inside if is_member:",
      syntaxReference:
        "if outer_condition:\n    if inner_condition:\n        ...\n    else:\n        ...\nelse:\n    ...",
      tests:
        'assert __user_globals["is_member"] is True and __user_globals["total"] == 80, "is_member should be True and total should be 80"\nassert __user_code.count("if") >= 2, "Use an if inside another if"\nassert __captured_output.strip() == "10% discount", "Print 10% discount for a member with total 80"',
      hint: "Indent the inner if and its else by four spaces inside the outer if block. The inner print lines need eight spaces.",
      solution:
        'is_member = True\ntotal = 80\nif is_member:\n    if total >= 100:\n        print("20% discount")\n    else:\n        print("10% discount")\nelse:\n    print("No discount")',
      explanation:
        "The outer check passes because is_member is True. The inner check is False for 80, so its else prints 10% discount.",
      expectedOutput: "10% discount",
    },
    {
      id: "recap",
      type: "recap",
      title: "Nested decisions",
      points: [
        "An if inside another if runs only when the outer condition is True.",
        "Add four spaces for each level of nesting.",
        "The inner else belongs to the nearest matching if at the same indentation.",
        "Prefer combining conditions when nesting does not add clarity.",
      ],
    },
  ],
};

const l2_4: Lesson = {
  id: "l2-4",
  levelId: "level-2",
  title: "Boolean logic",
  description: "Combine True and False values with and, or, and not to make richer conditions.",
  estimatedMinutes: 8,
  steps: [
    {
      id: "explain",
      type: "explain",
      title: "True, False, and the operators that join them",
      paragraphs: [
        "A boolean is a value that is either True or False. Comparisons like age >= 18 produce booleans.",
        "The and operator is True only when both sides are True. The or operator is True when at least one side is True. The not operator flips True to False and False to True.",
        "These operators let one if statement ask a compound question such as 'has a ticket and is old enough'.",
      ],
    },
    {
      id: "example",
      type: "code",
      title: "Combining two checks with and",
      introduction: "Run the program and read the two printed booleans.",
      code: "age = 20\nhas_id = True\nprint(age >= 18 and has_id)\nprint(age >= 21 or has_id)",
      explanation: [
        "age >= 18 is True and has_id is True, so the first line prints True.",
        "age >= 21 is False, but has_id is True, so the or expression prints True.",
        "Each compound expression is a single boolean value.",
      ],
      expectedOutput: "True\nTrue",
      canTrace: true,
    },
    {
      id: "predict",
      type: "predict",
      title: "Evaluate and, or, not",
      prompt: "What will this program print?",
      code: "print(not False)\nprint(5 > 3 and 2 > 4)\nprint(5 > 3 or 2 > 4)",
      options: [
        {
          id: "a",
          text: "True\nFalse\nTrue",
          feedback:
            "Correct. not False is True; and needs both sides True; or needs at least one side True.",
        },
        {
          id: "b",
          text: "False\nFalse\nTrue",
          feedback: "not flips the value, so not False is True.",
        },
        {
          id: "c",
          text: "True\nTrue\nFalse",
          feedback:
            "2 > 4 is False, so the and expression is False, while the or expression is True.",
        },
      ],
      answerId: "a",
      hint: "Evaluate each comparison on each line first, then apply and / or / not.",
      solution: "True\nFalse\nTrue",
      explanation:
        "not negates a single boolean, and requires both sides to be True, and or requires at least one side to be True.",
    },
    {
      id: "check",
      type: "check",
      title: "Pick the right operator",
      prompt:
        "You want a condition that is True only when a user is both logged in and has a subscription. Which operator should join the two checks?",
      options: [
        {
          id: "a",
          text: "and",
          feedback: "Correct. and requires every part of the condition to be True.",
        },
        {
          id: "b",
          text: "or",
          feedback: "or would also be True when only one check passes, which is too loose here.",
        },
        {
          id: "c",
          text: "not",
          feedback: "not reverses a single boolean rather than joining two conditions.",
        },
      ],
      answerId: "a",
      hint: "Both must be true at the same time.",
      solution: "and",
      explanation: "Use and when every condition must hold, and or when at least one is enough.",
    },
    {
      id: "try",
      type: "try",
      title: "Try boolean expressions",
      prompt:
        "Create x = 5 and y = 10. Print the result of x < y and y == 10. On the next line, print the result of x > y or x == 5. Expected output: True then True.",
      starterCode: "",
      placeholder: "# Create x and y\n# Print the two boolean expressions",
      syntaxReference: "print(a and b)\nprint(a or b)",
      tests:
        'assert __user_globals["x"] == 5 and __user_globals["y"] == 10, "Create x = 5 and y = 10"\nassert "and" in __user_code and "or" in __user_code, "Use both and and or"\nassert __captured_output.strip().splitlines() == ["True", "True"], "Print True on both lines"',
      hint: "Use print() twice, one expression on each line.",
      solution: "x = 5\ny = 10\nprint(x < y and y == 10)\nprint(x > y or x == 5)",
      explanation:
        "Both sides of the first and are True. In the second line the right side of or is True, which is enough for the whole expression to be True.",
      expectedOutput: "True\nTrue",
    },
    {
      id: "recap",
      type: "recap",
      title: "Boolean operators",
      points: [
        "Comparisons produce True or False.",
        "and is True only when both sides are True.",
        "or is True when at least one side is True.",
        "not reverses True and False.",
      ],
    },
  ],
};

const l2_5: Lesson = {
  id: "l2-5",
  levelId: "level-2",
  title: "Combining conditions",
  description: "Build precise conditions with and, or, not, and parentheses.",
  estimatedMinutes: 8,
  steps: [
    {
      id: "explain",
      type: "explain",
      title: "One condition, several requirements",
      paragraphs: [
        "Real decisions often need more than one check. You can combine comparisons directly inside an if condition using and and or.",
        "Use parentheses when you want to control the order, just like in arithmetic. not can reverse a whole group.",
        "Shorter conditions are easier to read. If a condition gets long, name part of it in a boolean variable first.",
      ],
    },
    {
      id: "example",
      type: "code",
      title: "A combined entry check",
      introduction:
        "This program allows entry only when the person is old enough and has a ticket.",
      code: 'age = 22\nhas_ticket = True\nif age >= 18 and has_ticket:\n    print("Welcome")\nelse:\n    print("Not allowed")',
      explanation: [
        "Both age >= 18 and has_ticket must be True.",
        "Since both are True, the block prints Welcome.",
        "If either check were False, the else block would run instead.",
      ],
      expectedOutput: "Welcome",
      canTrace: true,
    },
    {
      id: "predict",
      type: "predict",
      title: "Predict with or",
      prompt: "What will this program print?",
      code: 'a = 5\nb = 10\nif a > 10 or b > 5:\n    print("Yes")\nelse:\n    print("No")',
      options: [
        {
          id: "a",
          text: "Yes",
          feedback: "Correct. a > 10 is False, but b > 5 is True, so the or condition is True.",
        },
        {
          id: "b",
          text: "No",
          feedback: "Only one side of an or needs to be True, and b > 5 is True.",
        },
        {
          id: "c",
          text: "Nothing is printed",
          feedback: "One of the two branches always runs because there is an else.",
        },
      ],
      answerId: "a",
      hint: "Evaluate both comparisons separately before applying or.",
      solution: "Yes",
      explanation:
        "An or condition is True when at least one side is True. b > 5 is True, so the if branch runs.",
    },
    {
      id: "check",
      type: "check",
      title: "Read the logic",
      prompt: "What does not (raining or cold) mean?",
      options: [
        {
          id: "a",
          text: "It is not raining and it is not cold",
          feedback: "Correct. not reverses the whole group: neither raining nor cold.",
        },
        {
          id: "b",
          text: "It is not raining or it is not cold",
          feedback:
            "That would be not raining or not cold, which is different from not (raining or cold).",
        },
        {
          id: "c",
          text: "It is raining and cold",
          feedback: "That is the opposite: raining or cold without the not.",
        },
      ],
      answerId: "a",
      hint: "The not applies to everything inside the parentheses.",
      solution: "It is not raining and it is not cold",
      explanation: "not (A or B) is True only when both A and B are False.",
    },
    {
      id: "try",
      type: "try",
      title: "Gate a login check",
      prompt:
        'Create username = "" and password = "secret". If username is not empty and password is "secret", print Access granted; otherwise print Access denied. Expected output: Access denied.',
      starterCode: "",
      placeholder: "# Create username and password\n# Combine the two checks with and",
      syntaxReference:
        'if username != "" and password == "secret":\n    print("Access granted")\nelse:\n    print("Access denied")',
      tests:
        'assert __user_globals["username"] == "" and __user_globals["password"] == "secret", "Create username as an empty string and password as secret"\nassert "and" in __user_code, "Combine checks with and"\nassert "Access denied" in __captured_output.strip(), "Print Access denied when the username is empty"',
      hint: 'Check username != "" and password == "secret". Since username is empty, the combined condition is False.',
      solution:
        'username = ""\npassword = "secret"\nif username != "" and password == "secret":\n    print("Access granted")\nelse:\n    print("Access denied")',
      explanation:
        'Even though the password matches, username != "" is False. An and condition needs both sides to be True.',
      expectedOutput: "Access denied",
    },
    {
      id: "recap",
      type: "recap",
      title: "Combining conditions well",
      points: [
        "Put compound checks directly in the if condition with and / or / not.",
        "Parentheses control how the parts are grouped.",
        "Name a repeated or long check in a boolean variable for readability.",
      ],
    },
  ],
};

const l2_6: Lesson = {
  id: "l2-6",
  levelId: "level-2",
  title: "Practical decision-making",
  description: "Turn a word problem into ordered conditions and check edge cases.",
  estimatedMinutes: 10,
  steps: [
    {
      id: "explain",
      type: "explain",
      title: "From problem to branches",
      paragraphs: [
        "When a decision depends on several thresholds, list the conditions from most specific to least specific. For example, a 20% discount for totals of 100 or more must be checked before a 10% discount for totals of 50 or more.",
        "Compute intermediate values in variables first, then decide. This keeps each branch short and easy to test.",
        "Always test the boundaries: exactly 100, exactly 50, and values between them.",
      ],
    },
    {
      id: "example",
      type: "code",
      title: "A discount calculator",
      introduction:
        "The program sets a discount based on the order total, then prints the final price.",
      code: "total = 120\nif total >= 100:\n    discount = 20\nelif total >= 50:\n    discount = 10\nelse:\n    discount = 0\nprint(total - discount)",
      explanation: [
        "120 is at least 100, so discount becomes 20 and the other branches are skipped.",
        "The final print runs after the whole chain and prints 100.",
        "Checking >= 100 first prevents a large order from taking the smaller discount.",
      ],
      expectedOutput: "100",
      canTrace: true,
    },
    {
      id: "predict",
      type: "predict",
      title: "Test the boundary",
      prompt: "Using the same discount rules, what is printed when total is 50?",
      code: "total = 50\nif total >= 100:\n    discount = 20\nelif total >= 50:\n    discount = 10\nelse:\n    discount = 0\nprint(total - discount)",
      options: [
        {
          id: "a",
          text: "40",
          feedback:
            "Correct. 50 >= 100 is False, 50 >= 50 is True, so discount is 10 and 50 - 10 is 40.",
        },
        {
          id: "b",
          text: "30",
          feedback: "That uses a discount of 20, which requires a total of at least 100.",
        },
        {
          id: "c",
          text: "50",
          feedback: "A total of 50 meets the >= 50 condition, so a discount of 10 applies.",
        },
      ],
      answerId: "a",
      hint: "Check each condition with total equal to 50.",
      solution: "40",
      explanation: "The >= operator includes the boundary value, so 50 receives the 10 discount.",
    },
    {
      id: "check",
      type: "check",
      title: "Why order matters",
      prompt: "Why should total >= 100 be checked before total >= 50?",
      options: [
        {
          id: "a",
          text: "Because 120 also satisfies total >= 50, so the smaller discount would win if checked first",
          feedback:
            "Correct. The first True branch runs, so the most specific condition must come first.",
        },
        {
          id: "b",
          text: "Because Python cannot compare numbers over 100",
          feedback: "Python compares numbers of any size without trouble.",
        },
        {
          id: "c",
          text: "Because elif conditions are checked in reverse order",
          feedback: "elif conditions are checked from top to bottom, just like the initial if.",
        },
      ],
      answerId: "a",
      hint: "Think about which condition is also True for a total of 120.",
      solution:
        "Because 120 also satisfies total >= 50, so the smaller discount would win if checked first",
      explanation:
        "An elif chain runs the first True branch, so put the strictest threshold at the top.",
    },
    {
      id: "try",
      type: "try",
      title: "Check a purchase",
      prompt:
        "Create balance = 30 and price = 25. If balance is at least price, print Purchased. Otherwise print Not enough. Expected output: Purchased.",
      starterCode: "",
      placeholder: "# Create balance and price\n# Decide whether the purchase can happen",
      syntaxReference:
        'if balance >= price:\n    print("Purchased")\nelse:\n    print("Not enough")',
      tests:
        'assert __user_globals["balance"] == 30 and __user_globals["price"] == 25, "Create balance = 30 and price = 25"\nassert "else" in __user_code, "Use an else branch"\nassert __captured_output.strip() == "Purchased", "Print Purchased when balance is enough"',
      hint: "Compare balance >= price in the if condition, and put the other message in the else block.",
      solution:
        'balance = 30\nprice = 25\nif balance >= price:\n    print("Purchased")\nelse:\n    print("Not enough")',
      explanation: "30 >= 25 is True, so the if branch prints Purchased.",
      expectedOutput: "Purchased",
    },
    {
      id: "recap",
      type: "recap",
      title: "Practical decision checklist",
      points: [
        "Order conditions from most specific to least specific.",
        "Use >= or <= deliberately; they include the boundary value.",
        "Test the boundary values of every threshold.",
        "Keep branches short by calculating values first.",
      ],
    },
  ],
};

const l2_7: Lesson = {
  id: "l2-7",
  levelId: "level-2",
  title: "Level 2 checkpoint (decision programs)",
  description: "Combine if, elif, else, and boolean logic in complete decision programs.",
  estimatedMinutes: 10,
  steps: [
    {
      id: "explain",
      type: "explain",
      title: "Putting decisions together",
      paragraphs: [
        "This checkpoint mixes everything from Level 2: if statements, elif and else, nested checks, and boolean operators.",
        "Before you write code, say the rules out loud in order. Then translate each rule into a condition and a branch.",
        "If a check fails, read the condition again and test it with a specific value.",
      ],
    },
    {
      id: "example",
      type: "code",
      title: "A weather advisor",
      introduction: "Read how the program chooses exactly one message from three possibilities.",
      code: 'raining = True\ncold = False\nif raining and cold:\n    print("Wear a warm raincoat")\nelif raining:\n    print("Take an umbrella")\nelif cold:\n    print("Wear a jacket")\nelse:\n    print("Enjoy the weather")',
      explanation: [
        "raining and cold is False because cold is False.",
        "The next condition, raining, is True, so Take an umbrella is printed.",
        "The remaining elif and else are skipped.",
      ],
      expectedOutput: "Take an umbrella",
      canTrace: true,
    },
    {
      id: "predict",
      type: "predict",
      title: "Predict the decision",
      prompt: "What will this program print?",
      code: 'score = 65\nbonus = True\nif score >= 50 and bonus:\n    print("Passed with bonus")\nelif score >= 50:\n    print("Passed")\nelse:\n    print("Try again")',
      options: [
        {
          id: "a",
          text: "Passed with bonus",
          feedback: "Correct. score >= 50 is True and bonus is True, so the first branch runs.",
        },
        {
          id: "b",
          text: "Passed",
          feedback: "The elif is only checked when the first condition is False, which it is not.",
        },
        {
          id: "c",
          text: "Try again",
          feedback: "65 is at least 50, so the else branch does not run.",
        },
      ],
      answerId: "a",
      hint: "Evaluate the first compound condition with score = 65 and bonus = True.",
      solution: "Passed with bonus",
      explanation: "Both sides of the and are True, so the first branch is chosen.",
    },
    {
      id: "check",
      type: "check",
      title: "Find the right condition",
      prompt: "Which condition is True when a number n is between 1 and 10 inclusive?",
      options: [
        {
          id: "a",
          text: "n >= 1 and n <= 10",
          feedback: "Correct. Both comparisons must be True.",
        },
        {
          id: "b",
          text: "n >= 1 or n <= 10",
          feedback: "or is True for almost every number, including 99. Both bounds must hold.",
        },
        {
          id: "c",
          text: "n > 1 and n < 10",
          feedback: "That excludes 1 and 10, but the question says inclusive.",
        },
      ],
      answerId: "a",
      hint: "Inclusive means 1 and 10 are both allowed.",
      solution: "n >= 1 and n <= 10",
      explanation:
        "Use and to require both the lower and upper bounds, with >= and <= to include the endpoints.",
    },
    {
      id: "try",
      type: "try",
      title: "Weather decision",
      prompt:
        'Create weather = "rain" and has_umbrella = False. If it is raining and there is no umbrella, print Stay inside. If it is raining and there is an umbrella, print Take umbrella. Otherwise print Enjoy the day. Expected output: Stay inside.',
      starterCode: "",
      placeholder: "# Create weather and has_umbrella\n# Choose the right message",
      syntaxReference: 'if weather == "rain" and not has_umbrella:\n    ...',
      tests:
        'assert __user_globals["weather"] == "rain" and __user_globals["has_umbrella"] is False, "Create weather and has_umbrella as described"\nassert "elif" in __user_code, "Use elif for the second case"\nassert __captured_output.strip() == "Stay inside", "Print Stay inside when it rains without an umbrella"',
      hint: 'First condition: weather == "rain" and not has_umbrella. Second condition: weather == "rain".',
      solution:
        'weather = "rain"\nhas_umbrella = False\nif weather == "rain" and not has_umbrella:\n    print("Stay inside")\nelif weather == "rain" and has_umbrella:\n    print("Take umbrella")\nelse:\n    print("Enjoy the day")',
      explanation:
        "weather equals rain and has_umbrella is False, so not has_umbrella is True and the first branch runs.",
      expectedOutput: "Stay inside",
    },
    {
      id: "try-2",
      type: "try",
      title: "Score feedback",
      prompt:
        "Create score = 85. Print Excellent if score is 90 or more, print Good if score is 70 or more, print Needs practice if score is 50 or more, otherwise print Try again. Expected output: Good.",
      starterCode: "",
      placeholder: "# Create score\n# Use if, two elif branches, and else",
      syntaxReference:
        "if score >= 90:\n    ...\nelif score >= 70:\n    ...\nelif score >= 50:\n    ...\nelse:\n    ...",
      tests:
        'assert __user_globals["score"] == 85, "score should be 85"\nassert __user_code.count("elif") >= 2, "Use two elif branches"\nassert __captured_output.strip() == "Good", "A score of 85 should print Good"',
      hint: "85 is not 90 or more, but it is 70 or more, so the second branch should run.",
      solution:
        'score = 85\nif score >= 90:\n    print("Excellent")\nelif score >= 70:\n    print("Good")\nelif score >= 50:\n    print("Needs practice")\nelse:\n    print("Try again")',
      explanation:
        "The 90 threshold is False, the 70 threshold is True, so Good is printed and the rest of the chain is skipped.",
      expectedOutput: "Good",
    },
    {
      id: "recap",
      type: "recap",
      title: "Level 2 complete",
      points: [
        "if runs a block when a condition is True.",
        "elif tests another condition; else handles everything remaining.",
        "and, or, and not build compound conditions.",
        "Order conditions carefully and test boundary values.",
      ],
    },
  ],
};

export const level2Lessons = [l2_1, l2_2, l2_3, l2_4, l2_5, l2_6, l2_7];
