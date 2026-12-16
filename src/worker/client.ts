import type { DictionarySource, Misspelling, SpellEngine } from "../core/engine";
import type { EngineRequest, EngineResponse } from "./protocol";

interface PendingRequest {
  resolve(value: unknown): void;
  reject(error: Error): void;
}

class WorkerSpellEngine implements SpellEngine {
  private readonly worker: Worker;
  private readonly pending = new Map<number, PendingRequest>();
  private nextId = 1;
  private disposed = false;

  constructor() {
    this.worker = new Worker(new URL("./spell.worker.ts", import.meta.url), {
      type: "module",
      name: "arabic-spell-engine",
    });
    this.worker.onmessage = (event: MessageEvent<EngineResponse>) => {
      const response = event.data;
      const request = this.pending.get(response.id);
      if (!request) return;

      this.pending.delete(response.id);
      if (response.ok) request.resolve(response.data);
      else request.reject(new Error(response.error));
    };
    this.worker.onerror = (event) => {
      const error = new Error(event.message || "The spelling worker stopped unexpectedly.");
      for (const request of this.pending.values()) request.reject(error);
      this.pending.clear();
    };
  }

  init(dictionary: DictionarySource): Promise<number> {
    return this.request<number>({ type: "init", dictionary });
  }

  check(text: string): Promise<Misspelling[]> {
    return this.request<Misspelling[]>({ type: "check", text });
  }

  suggest(word: string): Promise<string[]> {
    return this.request<string[]>({ type: "suggest", word });
  }

  async dispose(): Promise<void> {
    if (this.disposed) return;
    try {
      await this.request<null>({ type: "dispose" });
    } finally {
      this.disposed = true;
      this.worker.terminate();
      for (const request of this.pending.values()) {
        request.reject(new Error("The spelling engine was disposed."));
      }
      this.pending.clear();
    }
  }

  private request<T>(message: Omit<EngineRequest, "id">): Promise<T> {
    if (this.disposed) return Promise.reject(new Error("The spelling engine is disposed."));

    const id = this.nextId++;
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, {
        resolve: (value) => resolve(value as T),
        reject,
      });
      this.worker.postMessage({ ...message, id });
    });
  }
}

export function createWorkerEngine(): SpellEngine {
  return new WorkerSpellEngine();
}
