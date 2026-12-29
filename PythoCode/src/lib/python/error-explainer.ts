export interface ErrorExplanation {
  exception: string;
  title: string;
  explanation: string;
  suggestion: string;
  line?: number;
}

const EXPLANATIONS: Record<string, Omit<ErrorExplanation, "exception" | "line">> = {
  NameError: {
    title: "Python cannot find that name",
    explanation: "A variable or function is being used before Python has been given that name, or its spelling does not match.",
    suggestion: "Check the spelling and capital letters, then make sure the line that creates the name runs before this line.",
  },
  SyntaxError: {
    title: "Python cannot understand this line yet",
    explanation: "The code does not follow Python's grammar. A missing colon, quote, bracket, or an incomplete instruction is often the cause.",
    suggestion: "Look at the marked line and the line just before it. Check that quotes and brackets are paired and that indented blocks have a colon.",
  },
  IndentationError: {
    title: "The indentation needs adjusting",
    explanation: "Python uses indentation to understand which lines belong together, and this line is not aligned as expected.",
    suggestion: "Use four spaces for each level inside a block. Do not mix tabs and spaces, and check the line above for a colon.",
  },
  TypeError: {
    title: "These values do not work together",
    explanation: "An operation or function received a kind of value it cannot use, such as text where a number was required.",
    suggestion: "Check the values on this line with type(). Convert a value when needed, or use an operation that matches its type.",
  },
  ValueError: {
    title: "The value has the right type but an unusable value",
    explanation: "Python understands the kind of value, but its contents cannot be used for this operation, such as int('hello').",
    suggestion: "Check the actual value being passed. Make sure text contains only what the conversion or function expects.",
  },
  ZeroDivisionError: {
    title: "A division used zero",
    explanation: "Python cannot divide a number by zero, so it stops instead of inventing a result.",
    suggestion: "Check the denominator on this line and make sure it is not zero before dividing.",
  },
  IndexError: {
    title: "That position is outside the sequence",
    explanation: "The code asked for an item position that does not exist. Positions start at 0, so the last position is one less than the length.",
    suggestion: "Check the index and the length of the sequence. Use a smaller index or add the missing item first.",
  },
  KeyError: {
    title: "That key is not in the dictionary",
    explanation: "The dictionary does not contain the exact key requested, including its spelling and capital letters.",
    suggestion: "Check the available keys and the key you used. Add the key first if it should exist.",
  },
  AttributeError: {
    title: "This value does not have that attribute",
    explanation: "The code used a dot to ask a value for something that its type does not provide, often because of a spelling or type mismatch.",
    suggestion: "Check the spelling after the dot and use type() to confirm what kind of value is before it.",
  },
  AssertionError: {
    title: "One of the checks did not pass",
    explanation: "Your program ran, but a check found a result different from the one the lesson needs.",
    suggestion: "Read the expected result, print the values involved, and adjust your program before running it again.",
  },
  EOFError: {
    title: "The program needed more input",
    explanation: "The program reached the end of its input before input() received an answer.",
    suggestion: "Run again and answer each prompt in the output console.",
  },
};

export function explainPythonError(traceback: string): ErrorExplanation {
  const lineMatches = [...traceback.matchAll(/File "(?:<string>|<learner>|<checks>)", line (\d+)/g)];
  const line = lineMatches.length > 0 ? Number(lineMatches[lineMatches.length - 1]?.[1]) : undefined;
  const exceptionMatch = traceback.match(/^([A-Za-z][A-Za-z0-9]*Error|AssertionError|KeyError|IndexError):/m);
  const exception = exceptionMatch?.[1] ?? "PythonError";
  const fallback = {
    title: "Python stopped while running the program",
    explanation: "Python reported an error and could not finish this run.",
    suggestion: "Read the last line of the original traceback, then inspect the line it points to.",
  };
  const details = EXPLANATIONS[exception] ?? fallback;
  return { exception, ...details, ...(line !== undefined ? { line } : {}) };
}
