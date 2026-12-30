import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PythonExecutionService } from "@/lib/python/execution-service";
import type { PythonRunCallbacks, WorkerResponse } from "@/lib/python/types";

class TestWorker {
  static instances: TestWorker[] = [];
  onmessage?: (event: MessageEvent<WorkerResponse>) => void;
  onerror?: () => void;
  postMessage = vi.fn();
  terminate = vi.fn();
  constructor(public url: string) {
    TestWorker.instances.push(this);
  }
  send(data: WorkerResponse) {
    this.onmessage?.({ data } as MessageEvent<WorkerResponse>);
  }
}
function callbacks(): PythonRunCallbacks {
  return {
    onStatus: vi.fn(),
    onStdout: vi.fn(),
    onStderr: vi.fn(),
    onDone: vi.fn(),
    onError: vi.fn(),
    onStopped: vi.fn(),
    onInput: vi.fn(),
  };
}
describe("Python execution", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    TestWorker.instances = [];
    vi.stubGlobal("Worker", TestWorker);
    vi.stubGlobal(
      "URL",
      class extends URL {
        static override createObjectURL = vi.fn(() => "blob:python-worker");
        static override revokeObjectURL = vi.fn();
      },
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });
  it("loads the same static worker in preview and production", () => {
    new PythonExecutionService().run({ code: 'print("Hello, Python")', mode: "run" }, callbacks());
    expect(TestWorker.instances[0]?.url).toBe("blob:python-worker");
    expect(URL.createObjectURL).toHaveBeenCalledWith(expect.any(Blob));
  });
  it("prepares once before code runs and reuses the ready worker", () => {
    const service = new PythonExecutionService();
    service.prepare();
    service.prepare();
    const worker = TestWorker.instances[0]!;
    expect(worker.postMessage).toHaveBeenCalledExactlyOnceWith({ type: "prepare" });
    expect(service.getPreparation()).toBe("loading");
    worker.send({ type: "ready" });
    vi.advanceTimersByTime(60000);
    expect(service.getPreparation()).toBe("ready");
    expect(worker.terminate).not.toHaveBeenCalled();
    service.run({ code: "print(1)", mode: "run" }, callbacks());
    expect(TestWorker.instances).toHaveLength(1);
  });
  it("can retry a failed background load with a fresh worker", () => {
    const service = new PythonExecutionService();
    service.prepare();
    vi.advanceTimersByTime(60000);
    expect(service.getPreparation()).toBe("error");
    expect(TestWorker.instances[0]?.terminate).toHaveBeenCalledOnce();
    service.prepare();
    expect(TestWorker.instances).toHaveLength(2);
    TestWorker.instances[1]!.send({ type: "ready" });
    expect(service.getPreparation()).toBe("ready");
  });
  it("waits for console input without timing out or replaying code", () => {
    const service = new PythonExecutionService();
    const cb = callbacks();
    const id = service.run({ code: 'input("Name? ")', mode: "run" }, cb);
    const worker = TestWorker.instances[0]!;
    worker.send({ type: "status", id, status: "running" });
    worker.send({ type: "status", id, status: "input" });
    vi.advanceTimersByTime(10000);
    expect(cb.onError).not.toHaveBeenCalled();
    expect(cb.onInput).toHaveBeenCalledOnce();
    service.submitInput(id, "Kapil");
    expect(worker.postMessage).toHaveBeenLastCalledWith({ type: "input", id, text: "Kapil" });
    expect(worker.postMessage).toHaveBeenCalledTimes(2);
  });
  it("terminates an infinite run after five seconds and recreates the worker", () => {
    const service = new PythonExecutionService();
    const cb = callbacks();
    const id = service.run({ code: "while True: pass", mode: "run" }, cb);
    const worker = TestWorker.instances[0]!;
    worker.send({ type: "status", id, status: "running" });
    vi.advanceTimersByTime(5000);
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(cb.onError).toHaveBeenCalledWith(expect.objectContaining({ kind: "timeout" }));
    service.run({ code: "print(1)", mode: "run" }, callbacks());
    expect(TestWorker.instances).toHaveLength(2);
  });
  it("stops only the owning run and ignores stale messages", () => {
    const service = new PythonExecutionService();
    const old = callbacks();
    const next = callbacks();
    const first = service.run({ code: "print(1)", mode: "run" }, old);
    const second = service.run({ code: "print(2)", mode: "run" }, next);
    service.stop(first);
    TestWorker.instances.at(-1)!.send({ type: "done", id: first });
    expect(next.onDone).not.toHaveBeenCalled();
    service.stop(second);
    expect(next.onStopped).toHaveBeenCalledOnce();
  });
});
