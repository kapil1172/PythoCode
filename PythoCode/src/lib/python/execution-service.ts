import type { PythonRunCallbacks, PythonRunRequest, WorkerResponse } from "./types";

export const RUN_TIMEOUT_MS = 5000;
export const LOAD_TIMEOUT_MS = 60000;

interface ActiveRun {
  id: string;
  callbacks: PythonRunCallbacks;
  /** Time allowed for Python/worker startup before the run begins. */
  loadTimer?: number;
  /** Time allowed for code execution (input waits are excluded). */
  runTimer?: number;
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
    return () => {
      this.listeners.delete(listener);
    };
  };
  private setPreparation(value: typeof this.preparation): void {
    if (this.preparation === value) return;
    this.preparation = value;
    this.listeners.forEach((listener) => listener());
  }
  private clearPreparationTimer(): void {
    if (this.preparationTimer !== undefined) window.clearTimeout(this.preparationTimer);
    this.preparationTimer = undefined;
  }
  private clearLoadTimer(active: ActiveRun | undefined): void {
    if (active?.loadTimer !== undefined) window.clearTimeout(active.loadTimer);
    if (active) delete active.loadTimer;
  }
  private clearRunTimer(active: ActiveRun | undefined): void {
    if (!active) return;
    if (active.runTimer !== undefined) window.clearTimeout(active.runTimer);
    delete active.runTimer;
    if (active.startedAt !== undefined) {
      active.remaining = Math.max(0, active.remaining - (performance.now() - active.startedAt));
      delete active.startedAt;
    }
  }
  private clearActiveTimers(active: ActiveRun | undefined): void {
    this.clearLoadTimer(active);
    this.clearRunTimer(active);
  }

  private failActive(active: ActiveRun, error: Parameters<PythonRunCallbacks["onError"]>[0]): void {
    this.clearActiveTimers(active);
    if (this.active === active) this.active = undefined;
    active.callbacks.onError(error);
  }

  private scheduleLoadTimeout(active: ActiveRun): void {
    this.clearLoadTimer(active);
    active.loadTimer = window.setTimeout(() => {
      delete active.loadTimer;
      if (this.active !== active) return;
      this.clearActiveTimers(active);
      this.destroyWorker();
      this.active = undefined;
      this.setPreparation("error");
      active.callbacks.onError({
        kind: "load",
        message: "Python took too long to load. Check your connection and try again.",
      });
    }, LOAD_TIMEOUT_MS);
  }

  private scheduleRunTimeout(active: ActiveRun): void {
    this.clearRunTimer(active);
    active.startedAt = performance.now();
    active.runTimer = window.setTimeout(
      () => {
        delete active.runTimer;
        if (this.active !== active) return;
        this.clearActiveTimers(active);
        this.destroyWorker();
        this.active = undefined;
        active.callbacks.onError({
          kind: "timeout",
          message:
            "This run took longer than 5 seconds, so it was stopped. Your code may contain an infinite loop.",
        });
      },
      Math.max(0, active.remaining),
    );
  }

  prepare(): void {
    if (this.preparation === "loading" || this.preparation === "ready") return;
    this.setPreparation("loading");
    this.clearPreparationTimer();
    try {
      this.ensureWorker().postMessage({ type: "prepare" });
    } catch {
      this.destroyWorker();
      this.setPreparation("error");
      return;
    }
    this.preparationTimer = window.setTimeout(() => {
      this.clearPreparationTimer();
      // A run that is already executing or waiting for input proves the runtime loaded.
      if (this.active && (this.active.waiting || this.active.startedAt !== undefined)) return;
      const active = this.active;
      if (active) this.clearActiveTimers(active);
      this.active = undefined;
      this.destroyWorker();
      this.setPreparation("error");
      active?.callbacks.onError({
        kind: "load",
        message: "Python took too long to load. Check your connection and try again.",
      });
    }, LOAD_TIMEOUT_MS);
  }

  private destroyWorker(): void {
    this.clearPreparationTimer();
    this.worker?.terminate();
    this.worker = undefined;
    this.setPreparation("idle");
  }

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;
    // Blob workers inherit document isolation, even when preview static assets lack COEP headers.
    const scriptUrl = new URL("/python.worker.js", window.location.origin).href;
    const bootstrap = URL.createObjectURL(
      new Blob([`importScripts(${JSON.stringify(scriptUrl)})`], { type: "text/javascript" }),
    );
    const worker = new Worker(bootstrap);
    window.setTimeout(() => URL.revokeObjectURL(bootstrap), 30000);
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      if (this.worker !== worker) return;
      this.handleMessage(event.data);
    };
    worker.onerror = () => {
      if (this.worker !== worker) return;
      const active = this.active;
      if (active) this.clearActiveTimers(active);
      this.destroyWorker();
      this.active = undefined;
      this.setPreparation("error");
      active?.callbacks.onError({
        kind: "worker",
        message: "The Python worker stopped unexpectedly. Try running the program again.",
      });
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
      const active = this.active;
      if (active) this.clearActiveTimers(active);
      this.active = undefined;
      this.destroyWorker();
      this.setPreparation("error");
      active?.callbacks.onError({
        kind: "load",
        message: "Python could not load. Check your connection and try again.",
      });
      return;
    }
    const active = this.active;
    if (!active || active.id !== message.id) return;
    if (message.type === "status") {
      active.callbacks.onStatus(message.status);
      if (message.status === "input") {
        this.clearLoadTimer(active);
        this.clearRunTimer(active);
        active.waiting = true;
        active.callbacks.onInput();
      } else if (message.status === "running") {
        active.waiting = false;
        this.clearLoadTimer(active);
        this.clearPreparationTimer();
        this.setPreparation("ready");
        if (active.runTimer === undefined) this.scheduleRunTimeout(active);
      }
    } else if (message.type === "stdout") {
      active.callbacks.onStdout(message.text);
    } else if (message.type === "stderr") {
      active.callbacks.onStderr(message.text);
    } else {
      this.clearActiveTimers(active);
      this.active = undefined;
      if (message.type === "done") {
        active.callbacks.onDone({
          ...(message.steps ? { steps: message.steps } : {}),
          ...(message.truncated ? { truncated: true } : {}),
        });
      } else {
        active.callbacks.onError(message.error);
      }
    }
  }

  run(request: PythonRunRequest, callbacks: PythonRunCallbacks): string {
    if (this.active) this.stop();
    const id = `run-${++this.counter}`;
    const inputBuffer =
      typeof SharedArrayBuffer !== "undefined" && window.crossOriginIsolated
        ? new SharedArrayBuffer(65544)
        : undefined;
    const active: ActiveRun = {
      id,
      callbacks,
      remaining: RUN_TIMEOUT_MS,
      waiting: false,
      ...(inputBuffer ? { inputBuffer } : {}),
    };
    this.active = active;
    try {
      this.ensureWorker().postMessage({
        type: "run",
        id,
        ...request,
        ...(inputBuffer ? { inputBuffer } : {}),
      });
      this.scheduleLoadTimeout(active);
    } catch {
      this.clearActiveTimers(active);
      this.destroyWorker();
      this.active = undefined;
      callbacks.onError({
        kind: "worker",
        message: "Python could not start. Try running the program again.",
      });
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
    this.scheduleRunTimeout(active);
  }

  stop(id?: string): void {
    const active = this.active;
    if (!active || (id && active.id !== id)) return;
    this.clearActiveTimers(active);
    this.destroyWorker();
    this.active = undefined;
    active.callbacks.onStopped();
  }
}

export const pythonExecutionService = new PythonExecutionService();
