import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { indentUnit, HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { indentMore, indentLess } from "@codemirror/commands";
import { Decoration, EditorView, keymap, placeholder as cmPlaceholder } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { useMemo } from "react";

interface CodeEditorProps {
  value: string;
  onChange(value: string): void;
  highlightLine?: number | undefined;
  ariaLabel: string;
  placeholder?: string | undefined;
}

const editorTheme = EditorView.theme({
  "&": { backgroundColor: "var(--secondary)", color: "var(--foreground)" },
  ".cm-content": { caretColor: "var(--foreground)" },
  ".cm-scroller": { fontFamily: "var(--font-code)" },
  ".cm-gutters": { backgroundColor: "var(--secondary)", color: "var(--muted-foreground)" },
  ".cm-activeLine": { backgroundColor: "var(--code-line)" },
  ".cm-activeLineGutter": { backgroundColor: "var(--code-line)" },
  ".cm-selectionBackground": { backgroundColor: "var(--accent)" },
  ".cm-placeholder": { color: "var(--muted-foreground)", opacity: "0.85" },
});

const syntaxTheme = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.operatorKeyword], color: "var(--code-keyword)" },
  { tag: [tags.string, tags.special(tags.string)], color: "var(--code-string)" },
  { tag: [tags.number, tags.bool, tags.null], color: "var(--code-number)" },
  {
    tag: [tags.comment, tags.lineComment, tags.blockComment],
    color: "var(--code-comment)",
    fontStyle: "italic",
  },
  {
    tag: [tags.function(tags.variableName), tags.function(tags.propertyName)],
    color: "var(--code-function)",
  },
  { tag: [tags.operator, tags.punctuation], color: "var(--foreground)" },
]);

function highlightedLine(lineNumber: number | undefined) {
  return EditorView.decorations.of((view) => {
    if (!lineNumber || lineNumber < 1 || lineNumber > view.state.doc.lines) return Decoration.none;
    const line = view.state.doc.line(lineNumber);
    return Decoration.set([Decoration.line({ class: "cm-highlighted-line" }).range(line.from)]);
  });
}

export function CodeEditor({
  value,
  onChange,
  highlightLine,
  ariaLabel,
  placeholder,
}: CodeEditorProps) {
  const extensions = useMemo(
    () => [
      python(),
      indentUnit.of("    "),
      syntaxHighlighting(syntaxTheme),
      keymap.of([
        { key: "Tab", run: indentMore },
        { key: "Shift-Tab", run: indentLess },
      ]),
      highlightedLine(highlightLine),
      ...(placeholder ? [cmPlaceholder(placeholder)] : []),
    ],
    [highlightLine, placeholder],
  );

  return (
    <div className="code-editor min-w-0" role="group" aria-label={ariaLabel}>
      <CodeMirror
        value={value}
        onChange={onChange}
        extensions={extensions}
        theme={editorTheme}
        basicSetup={{
          lineNumbers: true,
          foldGutter: false,
          autocompletion: false,
          bracketMatching: true,
        }}
        height="100%"
        minHeight="220px"
      />
    </div>
  );
}
