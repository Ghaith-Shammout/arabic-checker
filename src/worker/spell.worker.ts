import { findRejectedWords } from "../core/arabic";
import type { DictionarySource } from "../core/engine";
import { createHunspell, type HunspellChecker } from "./hunspell";
import type { EngineRequest, EngineResponse } from "./protocol";

interface WorkerScope {
  onmessage: ((event: MessageEvent<EngineRequest>) => void) | null;
  postMessage(message: EngineResponse): void;
}

const workerScope = self as unknown as WorkerScope;
let checker: HunspellChecker | null = null;
let initialization: Promise<number> | null = null;
let queue: Promise<void> = Promise.resolve();

async function initialize(dictionary: DictionarySource): Promise<number> {
  if (initialization) return initialization;

  initialization = (async () => {
    const startedAt = performance.now();
    const [affResponse, dicResponse] = await Promise.all([
      fetch(dictionary.affUrl),
      fetch(dictionary.dicUrl),
    ]);

    if (!affResponse.ok || !dicResponse.ok) {
      throw new Error(
        `Dictionary download failed (aff: ${affResponse.status}, dic: ${dicResponse.status}).`,
      );
    }

    const [affBuffer, dicBuffer] = await Promise.all([
      affResponse.arrayBuffer(),
      dicResponse.arrayBuffer(),
    ]);

    checker = await createHunspell(new Uint8Array(affBuffer), new Uint8Array(dicBuffer));
    return performance.now() - startedAt;
  })().catch((error: unknown) => {
    initialization = null;
    throw error;
  });

  return initialization;
}

async function handle(request: EngineRequest): Promise<unknown> {
  switch (request.type) {
    case "init":
      return initialize(request.dictionary);
    case "check": {
      if (!checker) throw new Error("The spelling engine has not been initialized.");
      const activeChecker = checker;
      return findRejectedWords(request.text, (word) => activeChecker.spell(word));
    }
    case "suggest":
      if (!checker) throw new Error("The spelling engine has not been initialized.");
      return checker.suggest(request.word);
    case "dispose":
      checker?.dispose();
      checker = null;
      initialization = null;
      return null;
  }
}

workerScope.onmessage = (event) => {
  const request = event.data;
  queue = queue.then(async () => {
    try {
      const data = await handle(request);
      workerScope.postMessage({ id: request.id, ok: true, data });
    } catch (error: unknown) {
      workerScope.postMessage({
        id: request.id,
        ok: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  });
};
