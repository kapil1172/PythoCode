export type PythonRunMode = "run" | "trace";
export type PythonStatus = "preparing" | "running" | "input";

export interface TraceStep {
  line: number;
  variables: Record<string, string>;
}

export interface PythonRunRequest {
  code: string;
  mode: PythonRunMode;
  testCode?: string;
}

export interface PythonRunError {
  kind: "python" | "timeout" | "load" | "worker";
  message: string;
  traceback?: string;
}

export interface PythonRunCallbacks {
  onStatus(status: PythonStatus): void;
  onStdout(text: string): void;
  onStderr(text: string): void;
  onDone(result: { steps?: TraceStep[]; truncated?: boolean }): void;
  onError(error: PythonRunError): void;
  onStopped(): void;
  onInput(): void;
}

export interface WorkerRequest extends PythonRunRequest {
  type: "run";
  id: string;
  inputBuffer?: SharedArrayBuffer;
}

export type WorkerResponse =
  | { type: "ready" }
  | { type: "prepare-error"; message: string }
  | { type: "status"; id: string; status: PythonStatus }
  | { type: "stdout"; id: string; text: string }
  | { type: "stderr"; id: string; text: string }
  | { type: "done"; id: string; steps?: TraceStep[]; truncated?: boolean }
  | { type: "error"; id: string; error: PythonRunError };
