/* Classic worker: served unchanged in native preview and production. Protocol: src/lib/python/types.ts. */
const PYODIDE_INDEX = self.location.origin + "/pyodide/0.28.3/";
let runtime;
let loading;
let activeId = "";
let resolveInput;
let inputBuffer;
let outputBytes = 0;
const decoder = new TextDecoder();
const send = (message) => self.postMessage({ ...message, id: activeId });

self.__request_input = () => {
  send({ type: "status", status: "input" });
  if (inputBuffer) {
    const control = new Int32Array(inputBuffer, 0, 2);
    Atomics.wait(control, 0, 0);
    const text = decoder.decode(new Uint8Array(inputBuffer, 8, Atomics.load(control, 1)).slice());
    Atomics.store(control, 0, 0);
    send({ type: "status", status: "running" });
    return text;
  }
  return new Promise((resolve) => {
    resolveInput = resolve;
  });
};

async function getRuntime() {
  if (runtime) return runtime;
  if (loading) return loading;
  loading = loadRuntime();
  try {
    return await loading;
  } finally {
    loading = undefined;
  }
}

async function loadRuntime() {
  importScripts(`${PYODIDE_INDEX}pyodide.js`);
  const loaded = await self.loadPyodide({ indexURL: PYODIDE_INDEX });
  const write = (type, bytes) => {
    if (outputBytes < 65536) {
      send({ type, text: decoder.decode(bytes.subarray(0, 65536 - outputBytes)) });
      outputBytes += bytes.length;
      if (outputBytes >= 65536) send({ type, text: "\n[Output limit reached]\n" });
    }
    return bytes.length;
  };
  loaded.setStdout({ write: (bytes) => write("stdout", bytes) });
  loaded.setStderr({ write: (bytes) => write("stderr", bytes) });
  runtime = loaded;
  return loaded;
}

const INPUT_PROGRAM = String.raw`
import builtins as __builtins_module
import js as __js
from pyodide.ffi import run_sync as __run_sync, can_run_sync as __can_run_sync

def __console_input(prompt=""):
    print(str(prompt), end="", flush=True)
    if __js.__shared_input:
        return str(__js.__request_input())
    if not __can_run_sync():
        raise RuntimeError("Interactive input needs a browser with JavaScript Promise Integration, such as current Chrome or Edge. Open this app in a supported browser to use input().")
    return str(__run_sync(__js.__request_input()))

__builtins_module.input = __console_input
`;
const TRACE_PROGRAM = String.raw`
import sys as __sys
import json as __json
__steps = []
__user_globals = {"__name__": "__main__"}

def __safe_repr(value):
    try:
        text = repr(value)
        return text if len(text) <= 120 else text[:117] + "..."
    except Exception:
        return "<unavailable>"

def __tracer(frame, event, arg):
    if frame.f_code.co_filename == "<learner>" and event == "line" and len(__steps) < 500:
        __steps.append({
            "line": frame.f_lineno,
            "variables": {key: __safe_repr(value) for key, value in frame.f_locals.items() if not key.startswith("__")},
        })
    return __tracer

__sys.settrace(__tracer)
try:
    exec(compile(__user_code, "<learner>", "exec"), __user_globals)
finally:
    __sys.settrace(None)
__json.dumps(__steps)
`;

const RUN_PROGRAM = String.raw`
import sys as __sys
import io as __io
__user_globals = {"__name__": "__main__"}
_test_capture = __io.StringIO()
class __Tee:
    def write(self, text):
        _test_capture.write(text)
        return _original_stdout.write(text)
    def flush(self):
        _original_stdout.flush()
_original_stdout = __sys.stdout
try:
    if __test_code:
        __sys.stdout = __Tee()
    exec(compile(__user_code, "<learner>", "exec"), __user_globals)
finally:
    __sys.stdout = _original_stdout
if __test_code:
    __user_globals["__captured_output"] = _test_capture.getvalue()
    __user_globals["__user_globals"] = __user_globals
    __user_globals["__user_code"] = __user_code
    exec(compile(__test_code, "<checks>", "exec"), __user_globals)
`;

self.onmessage = async ({ data: request }) => {
  if (request.type === "prepare") {
    try {
      await getRuntime();
      self.postMessage({ type: "ready" });
    } catch (error) {
      self.postMessage({
        type: "prepare-error",
        message: error instanceof Error ? error.message : String(error),
      });
    }
    return;
  }
  if (request.type === "input") {
    if (request.id !== activeId || !resolveInput) return;
    const resolve = resolveInput;
    resolveInput = undefined;
    send({ type: "status", status: "running" });
    resolve(request.text);
    return;
  }
  if (request.type !== "run") return;
  activeId = request.id;
  inputBuffer = request.inputBuffer;
  self.__shared_input = Boolean(inputBuffer);
  outputBytes = 0;
  try {
    send({ type: "status", status: "preparing" });
    const pyodide = await getRuntime();
    send({ type: "status", status: "running" });
    pyodide.globals.set("__user_code", request.code);
    pyodide.globals.set("__test_code", request.testCode || "");
    await pyodide.runPythonAsync(INPUT_PROGRAM);
    if (request.mode === "trace") {
      const result = await pyodide.runPythonAsync(TRACE_PROGRAM);
      const steps = JSON.parse(String(result));
      send({ type: "done", steps, truncated: steps.length >= 500 });
    } else {
      await pyodide.runPythonAsync(RUN_PROGRAM);
      send({ type: "done" });
    }
  } catch (error) {
    const traceback = error instanceof Error ? error.message : String(error);
    send({
      type: "error",
      error: { kind: runtime ? "python" : "load", message: traceback, traceback },
    });
  }
};
