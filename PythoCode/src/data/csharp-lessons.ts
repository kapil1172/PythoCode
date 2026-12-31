export interface CSharpOption {
  id: string;
  text: string;
}

export interface CSharpLesson {
  id: string;
  title: string;
  text: string;
  code: string;
  output: string;
  question: {
    id: string;
    prompt: string;
    options: CSharpOption[];
    answerId: string;
  };
}

/** C# snippets are compared with the target text; nothing is compiled or executed. */
const RAW_LESSONS: ReadonlyArray<
  readonly [
    title: string,
    text: string,
    code: string,
    output: string,
    prompt: string,
    options: readonly string[],
  ]
> = [
  [
    "Your first line",
    "Console.WriteLine prints a line. C# statements end with a semicolon.",
    'Console.WriteLine("Hello, C#!");',
    "Hello, C#!",
    "What ends a C# statement?",
    [";", ":", "."],
  ],
  [
    "Variables",
    "Every variable has a type. int holds whole numbers.",
    "int score = 10;\nConsole.WriteLine(score);",
    "10",
    "Which type holds whole numbers?",
    ["int", "string", "bool"],
  ],
  [
    "Strings",
    "$ before a string lets you put variables inside braces.",
    'string name = "Sam";\nConsole.WriteLine($"Hi {name}");',
    "Hi Sam",
    "What starts an interpolated string?",
    ["$", "#", "&"],
  ],
  [
    "Decisions",
    "if runs its block only when the condition is true.",
    'int age = 20;\nif (age >= 18)\n{\n    Console.WriteLine("Adult");\n}',
    "Adult",
    "Which operator tests equality?",
    ["==", "=", "=>"],
  ],
  [
    "Loops",
    "for repeats while its condition stays true.",
    "for (int i = 1; i <= 3; i++)\n{\n    Console.WriteLine(i);\n}",
    "1\n2\n3",
    "What does i++ do?",
    ["Adds 1 to i", "Doubles i", "Resets i"],
  ],
  [
    "Methods",
    "A method is a named piece of code you can call. int before the name is what it returns.",
    "int Add(int a, int b) => a + b;\nConsole.WriteLine(Add(2, 3));",
    "5",
    "What does a void method return?",
    ["Nothing", "0", "An empty string"],
  ],
];

export const CSHARP_LESSONS: readonly CSharpLesson[] = RAW_LESSONS.map(
  ([title, text, code, output, prompt, options], index) => {
    const id = `cs-${index + 1}`;
    return {
      id,
      title,
      text,
      code,
      output,
      question: {
        id,
        prompt,
        options: options.map((option, optionIndex) => ({ id: String(optionIndex), text: option })),
        answerId: "0",
      },
    };
  },
);

/** Ignores whitespace, line breaks and // comments, but keeps string literals exact. */
export function csharpCodeMatches(typed: string, expected: string): boolean {
  const squash = (source: string) =>
    source.replace(
      /("(?:\\.|[^"\\])*")|\/\/.*|\s+/g,
      (_, literal: string | undefined) => literal ?? "",
    );
  return squash(typed) === squash(expected);
}
