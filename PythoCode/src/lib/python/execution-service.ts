import type { PythonRunCallbacks, PythonRunRequest, WorkerResponse } from "./types";

interface ActiveRun {
  id: string;
  callbacks: PythonRunCallbacks;
  timeout?: number;
  startedAt?: number;
  remaining: number;
  waiting: boolean;
  inputBuffer?: SharedArrayBuffer;
}

export class PythonExecutionService {
  private worker: Worker | undefined;
  private active: ActiveRun | undefined;
  private counter = 0;
  private preparation: "idle" | "loading" | "ready" | "error" = "idle";
  private listeners = new Set<() => void>();
  private preparationTimer: number | undefined;

  getPreparation = () => this.preparation;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  private setPreparation(value: typeof this.preparation): void {
    this.preparation = value;
    this.listeners.forEach((listener) => listener());
  }
  private clearPreparationTimer(): void {
    if (this.preparationTimer !== undefined) window.clearTimeout(this.preparationTimer);
    this.preparationTimer = undefined;
  }
  prepare(): void {
    if (this.preparation === "loading" || this.preparation === "ready") return;
    this.setPreparation("loading");
    try {
      this.ensureWorker().postMessage({ type: "prepare" });
      this.preparationTimer = window.setTimeout(() => {
        this.clearTimer();
        const active = this.active;
        this.active = undefined;
        this.destroyWorker();
        this.setPreparation("error");
        active?.callbacks.onError({ kind: "load", message: "Python took too long to load. Check your connection and try again." });
      }, 60000);
    } catch {
      this.destroyWorker();
      this.setPreparation("error");
    }
  }

  private destroyWorker(): void {
    this.clearPreparationTimer();
    this.worker?.terminate();
    this.worker = undefined;
    this.setPreparation("idle");
  }

  private clearTimer(): void {
    if (this.active?.timeout !== undefined) window.clearTimeout(this.active.timeout);
    if (this.active?.startedAt !== undefined) {
      this.active.remaining -= performance.now() - this.active.startedAt;
      delete this.active.startedAt;
    }
  }

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;
    // Blob workers inherit document isolation, even when preview static assets lack COEP headers.
    const scriptUrl = new URL("/python.worker.js", window.location.origin).href;
    const bootstrap = URL.createObjectURL(new Blob([`importScripts(${JSON.stringify(scriptUrl)})`], { type: "text/javascript" }));
    const worker = new Worker(bootstrap);
    window.setTimeout(() => URL.revokeObjectURL(bootstrap), 30000);
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => this.handleMessage(event.data);
    worker.onerror = () => {
      this.clearTimer();
      const active = this.active;
      this.destroyWorker();
      this.active = undefined;
      this.setPreparation("error");
      active?.callbacks.onError({ kind: "worker", message: "The Python worker stopped unexpectedly. Try running the program again." });
    };
    this.worker = worker;
    return worker;
  }

  private handleMessage(message: WorkerResponse): void {
    if (message.type === "ready") {
      this.clearPreparationTimer();
      this.setPreparation("ready");
      return;
    }
    if (message.type === "prepare-error") {
      console.error("Python preparation failed:", message.message);
      this.clearTimer();
      const active = this.active;
      this.active = undefined;
      this.destroyWorker();
      this.setPreparation("error");
      active?.callbacks.onError({ kind: "load", message: "Python could not load. Check your connection and try again." });
      return;
    }
    const active = this.active;
    if (!active || active.id !== message.id) return;
    if (message.type === "status") {
      if (message.status !== "preparing") this.clearTimer();
      active.waiting = message.status === "input";
      active.callbacks.onStatus(message.status);
      if (active.waiting) {
        active.callbacks.onInput();
      } else if (message.status === "running") {
        this.clearPreparationTimer();
        this.setPreparation("ready");
        active.startedAt = performance.now();
        active.timeout = window.setTimeout(() => {
          this.destroyWorker();
          this.active = undefined;
          active.callbacks.onError({ kind: "timeout", message: "This run took longer than 5 seconds, so it was stopped. Your code may contain an infinite loop." });
        }, Math.max(0, active.remaining));
      }
    } else if (message.type === "stdout") {
      active.callbacks.onStdout(message.text);
    } else if (message.type === "stderr") {
      active.callbacks.onStderr(message.text);
    } else {
      this.clearTimer();
      this.active = undefined;
      if (message.type === "done") active.callbacks.onDone({ ...(message.steps ? { steps: message.steps } : {}), ...(message.truncated ? { truncated: true } : {}) });
      else active.callbacks.onError(message.error);
    }
  }

  run(request: PythonRunRequest, callbacks: PythonRunCallbacks): string {
    if (this.active) this.stop();
    const id = `run-${++this.counter}`;
    const inputBuffer = typeof SharedArrayBuffer !== "undefined" && window.crossOriginIsolated ? new SharedArrayBuffer(65544) : undefined;
    const active: ActiveRun = { id, callbacks, remaining: 5000, waiting: false, ...(inputBuffer ? { inputBuffer } : {}) };
    this.active = active;
    try {
      this.ensureWorker().postMessage({ type: "run", id, ...request, ...(inputBuffer ? { inputBuffer } : {}) });
      active.timeout = window.setTimeout(() => {
        if (this.active !== active) return;
        this.destroyWorker();
        this.active = undefined;
        callbacks.onError({ kind: "load", message: "Python took too long to load. Check your connection and try again." });
      }, 60000);
    } catch {
      this.destroyWorker();
      this.active = undefined;
      callbacks.onError({ kind: "worker", message: "Python could not start. Try running the program again." });
    }
    return id;
  }

  submitInput(id: string, text: string): void {
    const active = this.active;
    if (!active || active.id !== id || !active.waiting) return;
    active.waiting = false;
    active.callbacks.onStdout(`${text}\n`);
    if (active.inputBuffer) {
      const bytes = new TextEncoder().encode(text);
      const control = new Int32Array(active.inputBuffer, 0, 2);
      new Uint8Array(active.inputBuffer, 8).set(bytes.subarray(0, 65536));
      Atomics.store(control, 1, Math.min(bytes.length, 65536));
      Atomics.store(control, 0, 1);
      Atomics.notify(control, 0);
    } else {
      this.worker?.postMessage({ type: "input", id, text });
    }
  }

  stop(id?: string): void {
    const active = this.active;
    if (!active || (id && active.id !== id)) return;
    this.clearTimer();
    this.destroyWorker();
    this.active = undefined;
    active.callbacks.onStopped();
  }
}

export const pythonExecutionService = new PythonExecutionService();
