export interface ProjectMilestone {
  id: string;
  title: string;
  description: string;
  hint: string;
  tests: string;
}

export interface Project {
  id: string;
  title: string;
  summary: string;
  level: string;
  estimatedMinutes: number;
  requirements: string[];
  starterCode: string;
  milestones: ProjectMilestone[];
  notes: string[];
}

export const PROJECTS: Project[] = [
  {
    id: "greeting-card",
    title: "Greeting Card",
    summary: "Build a printable greeting card from variables, strings, and print().",
    level: "Level 1 practice",
    estimatedMinutes: 15,
    requirements: [
      'Create a variable name with the value "Ada".',
      'Create a variable hobby with the value "coding".',
      "Print a line that says: Hello, Ada!",
      "Print a line that mentions the hobby: I love coding.",
      "Add a border line of 20 equals signs before and after the message.",
    ],
    starterCode: "# Greeting Card\n# Create your variables, then print a bordered greeting.\n",
    milestones: [
      {
        id: "details",
        title: "1. Create your details",
        description: 'Create two variables: name = "Ada" and hobby = "coding".',
        hint: 'Use the assignment operator: name = "Ada" on its own line.',
        tests:
          'assert __user_globals.get("name") == "Ada", "Create name with the value Ada"\nassert __user_globals.get("hobby") == "coding", "Create hobby with the value coding"',
      },
      {
        id: "greeting",
        title: "2. Print the greeting",
        description:
          'Print "Hello, Ada!" built from the name variable, then print "I love coding." built from hobby.',
        hint: 'Join text with +: print("Hello, " + name + "!") and print("I love " + hobby + ".")',
        tests:
          'lines = __captured_output.strip().splitlines()\nassert "Hello, Ada!" in lines, "Print the line Hello, Ada!"\nassert "I love coding." in lines, "Print the line I love coding."',
      },
      {
        id: "border",
        title: "3. Add the border",
        description: "Put a line of 20 equals signs at the top and bottom of the card.",
        hint: 'Print "====================" as the first output line and as the last output line.',
        tests:
          'lines = __captured_output.strip().splitlines()\nassert lines and lines[0] == "====================", "Start with a border of 20 equals signs"\nassert lines[-1] == "====================", "End with a border of 20 equals signs"\nassert "Hello, Ada!" in lines, "Keep the greeting inside the card"\nassert "I love coding." in lines, "Keep the hobby line inside the card"',
      },
    ],
    notes: [
      'Strings can be joined with +, for example "Hello, " + name.',
      "Print lines in the order you want them to appear on the card.",
    ],
  },
  {
    id: "login-check",
    title: "Login Check",
    summary: "Protect a tiny login screen with boolean logic and nested if statements.",
    level: "Level 2 practice",
    estimatedMinutes: 20,
    requirements: [
      'Create username = "ada", password = "python123", and is_active = True.',
      "If the username and password both match, check is_active.",
      "Print Access granted when active, Account disabled when inactive.",
      "Print Access denied when the credentials are wrong.",
      "Test with the given values: the expected output is Access granted.",
    ],
    starterCode: "# Login Check\n# Create the three variables, then decide the right message.\n",
    milestones: [
      {
        id: "inputs",
        title: "1. Set the account details",
        description: 'Create username = "ada", password = "python123", and is_active = True.',
        hint: "Strings need quotation marks; True has a capital T and no quotes.",
        tests:
          'assert __user_globals.get("username") == "ada", "username should be ada"\nassert __user_globals.get("password") == "python123", "password should be python123"\nassert __user_globals.get("is_active") is True, "is_active should be True"',
      },
      {
        id: "credentials",
        title: "2. Check the credentials",
        description:
          'Use an if statement with and to check username equals "ada" and password equals "python123". Print Access denied in the else branch.',
        hint: 'if username == "ada" and password == "python123": ... else: print("Access denied")',
        tests:
          'assert "and" in __user_code, "Combine the two checks with and"\nassert "Access denied" in __user_code, "Include an Access denied branch"\nassert "Access granted" in __captured_output, "Grant access for the correct credentials"',
      },
      {
        id: "active",
        title: "3. Check whether the account is active",
        description:
          "Inside the credentials branch, add a nested if: print Access granted when is_active is True, otherwise print Account disabled.",
        hint: 'Indent an inner if is_active: ... else: print("Account disabled") inside the outer if block.',
        tests:
          'assert __captured_output.strip().splitlines()[-1] == "Access granted", "The final message should be Access granted for the given values"\nassert __user_code.count("if") >= 2, "Add a nested if for is_active"\nassert "Account disabled" in __user_code, "Handle the inactive account case"',
      },
    ],
    notes: [
      "A nested if goes inside the outer if block, indented by four more spaces.",
      "The outer else belongs to the credentials check; the inner else belongs to is_active.",
    ],
  },
  {
    id: "countdown-sum",
    title: "Countdown & Sum",
    summary: "Preview loops: count down with range() and add up numbers 1 to 5.",
    level: "Level 3 preview",
    estimatedMinutes: 20,
    requirements: [
      "Print 3, 2, 1 on separate lines using a for loop and range().",
      "Add the numbers 1 through 5 into a variable named total using a loop.",
      "Print total at the end (it should be 15).",
      "Expected output: 3, 2, 1, 15 — each on its own line.",
    ],
    starterCode:
      "# Countdown & Sum\n# Loops are covered in Level 3. Try them here with the hints.\n",
    milestones: [
      {
        id: "countdown",
        title: "1. Count down from 3 to 1",
        description: "Use a for loop with range(3, 0, -1) to print 3, 2, and 1.",
        hint: "for number in range(3, 0, -1): then print(number) indented below it.",
        tests:
          'assert "for " in __user_code and "range" in __user_code, "Use a for loop with range()"\nassert __captured_output.strip().splitlines()[:3] == ["3", "2", "1"], "The first three output lines should be 3, 2, 1"',
      },
      {
        id: "sum",
        title: "2. Add 1 through 5",
        description: "Create total = 0, then loop over range(1, 6) and add each number to total.",
        hint: "total = 0; for number in range(1, 6): total += number",
        tests:
          'assert __user_globals.get("total") == 15, "total should be 15 after adding 1 through 5"',
      },
      {
        id: "output",
        title: "3. Print the final total",
        description:
          "Print the value of total after the loops. The full output should be 3, 2, 1, 15.",
        hint: "Put print(total) after the sum loop, at the left margin (not indented).",
        tests:
          'assert __captured_output.strip().splitlines() == ["3", "2", "1", "15"], "Print the countdown then the total 15"\nassert "for " in __user_code and "range" in __user_code, "Use for loops"',
      },
    ],
    notes: [
      "range(start, stop, step) does not include stop.",
      "Lines inside a loop are indented four spaces; the next unindented line runs after the loop ends.",
    ],
  },
];

export function getProject(id: string): Project | undefined {
  return PROJECTS.find((project) => project.id === id);
}
