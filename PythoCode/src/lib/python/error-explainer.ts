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
    explanation:
      "A variable or function is being used before Python has been given that name, or its spelling does not match.",
    suggestion:
      "Check the spelling and capital letters, then make sure the line that creates the name runs before this line.",
  },
  SyntaxError: {
    title: "Python cannot understand this line yet",
    explanation:
      "The code does not follow Python's grammar. A missing colon, quote, bracket, or an incomplete instruction is often the cause.",
    suggestion:
      "Look at the marked line and the line just before it. Check that quotes and brackets are paired and that indented blocks have a colon.",
  },
  IndentationError: {
    title: "The indentation needs adjusting",
    explanation:
      "Python uses indentation to understand which lines belong together, and this line is not aligned as expected.",
    suggestion:
      "Use four spaces for each level inside a block. Do not mix tabs and spaces, and check the line above for a colon.",
  },
  TabError: {
    title: "Tabs and spaces are mixed together",
    explanation:
      "Python cannot tell which indentation level you mean when tabs and spaces are used in the same block.",
    suggestion: "Replace tabs with four spaces on every indented line.",
  },
  TypeError: {
    title: "These values do not work together",
    explanation:
      "An operation or function received a kind of value it cannot use, such as text where a number was required.",
    suggestion:
      "Check the values on this line with type(). Convert a value when needed, or use an operation that matches its type.",
  },
  ValueError: {
    title: "The value has the right type but an unusable value",
    explanation:
      "Python understands the kind of value, but its contents cannot be used for this operation, such as int('hello').",
    suggestion:
      "Check the actual value being passed. Make sure text contains only what the conversion or function expects.",
  },
  ZeroDivisionError: {
    title: "A division used zero",
    explanation:
      "Python cannot divide a number by zero, so it stops instead of inventing a result.",
    suggestion: "Check the denominator on this line and make sure it is not zero before dividing.",
  },
  IndexError: {
    title: "That position is outside the sequence",
    explanation:
      "The code asked for an item position that does not exist. Positions start at 0, so the last position is one less than the length.",
    suggestion:
      "Check the index and the length of the sequence. Use a smaller index or add the missing item first.",
  },
  KeyError: {
    title: "That key is not in the dictionary",
    explanation:
      "The dictionary does not contain the exact key requested, including its spelling and capital letters.",
    suggestion:
      "Check the available keys and the key you used. Add the key first if it should exist.",
  },
  AttributeError: {
    title: "This value does not have that attribute",
    explanation:
      "The code used a dot to ask a value for something that its type does not provide, often because of a spelling or type mismatch.",
    suggestion:
      "Check the spelling after the dot and use type() to confirm what kind of value is before it.",
  },
  AssertionError: {
    title: "One of the checks did not pass",
    explanation:
      "Your program ran, but a check found a result different from the one the lesson needs.",
    suggestion:
      "Read the check message above, compare your output or value with what was asked, and adjust your program before running it again.",
  },
  EOFError: {
    title: "The program needed more input",
    explanation: "The program reached the end of its input before input() received an answer.",
    suggestion: "Run again and answer each prompt in the output console.",
  },
  FileNotFoundError: {
    title: "Python could not find that file",
    explanation: "The program tried to open a file that does not exist in the current folder.",
    suggestion:
      "Check the file name and spelling. In the browser playground only files your program creates in the same run exist.",
  },
  ModuleNotFoundError: {
    title: "That module is not available",
    explanation: "The import asked for a module that Python could not find.",
    suggestion:
      "Check the module name spelling. Only modules bundled with Python in the browser can be imported.",
  },
  RecursionError: {
    title: "The function called itself too many times",
    explanation: "A recursive function kept calling itself without reaching a base case.",
    suggestion:
      "Check that every recursive path moves toward a condition that returns without calling the function again.",
  },
  UnboundLocalError: {
    title: "This local variable was used before it had a value",
    explanation:
      "The function assigned to this variable somewhere, so Python treats it as local, but the value was read before that assignment ran.",
    suggestion: "Assign the value before reading it, or pass it in as a parameter.",
  },
  OverflowError: {
    title: "The number is too large for this operation",
    explanation:
      "Python could not complete this numeric operation because the result does not fit the required range.",
    suggestion: "Use smaller values or check the arguments passed to the function.",
  },
  ImportError: {
    title: "Something in that import could not be found",
    explanation: "Python found the module but not the name you asked it to import.",
    suggestion:
      "Check the imported name for spelling and capital letters, or import the module itself and use module.name.",
  },
};

export function explainPythonError(traceback: string): ErrorExplanation {
  const lineMatches = [
    ...traceback.matchAll(/File "(?:<string>|<learner>|<checks>)", line (\d+)/g),
  ];
  const line =
    lineMatches.length > 0 ? Number(lineMatches[lineMatches.length - 1]?.[1]) : undefined;
  const exceptionMatch = traceback.match(/^([A-Za-z][A-Za-z0-9]*Error):/m);
  const exception = exceptionMatch?.[1] ?? "PythonError";
  const fallback = {
    title: "Python stopped while running the program",
    explanation: "Python reported an error and could not finish this run.",
    suggestion: "Read the last line of the original traceback, then inspect the line it points to.",
  };
  const details = EXPLANATIONS[exception] ?? fallback;
  return { exception, ...details, ...(line !== undefined ? { line } : {}) };
}

/** The message after `AssertionError:` in a traceback, if any. */
export function extractExceptionMessage(traceback: string): string | undefined {
  const lines = traceback.trim().split("\n");
  const last = lines[lines.length - 1] ?? "";
  const match = last.match(/^[A-Za-z_][A-Za-z0-9_]*(?::\s*(.*))?$/);
  return match?.[1]?.trim() || undefined;
}
