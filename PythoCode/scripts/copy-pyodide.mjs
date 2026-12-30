// Serve Python from our own site instead of a third-party CDN.
import { cpSync, mkdirSync } from "node:fs";

mkdirSync("public/pyodide/0.28.3", { recursive: true });
for (const f of [
  "pyodide.js",
  "pyodide.asm.js",
  "pyodide.asm.wasm",
  "python_stdlib.zip",
  "pyodide-lock.json",
])
  cpSync(`node_modules/pyodide/${f}`, `public/pyodide/0.28.3/${f}`);
