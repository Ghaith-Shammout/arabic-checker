import type { DictionarySource } from "../core/engine";

export type EngineRequest =
  | { id: number; type: "init"; dictionary: DictionarySource }
  | { id: number; type: "check"; text: string }
  | { id: number; type: "suggest"; word: string }
  | { id: number; type: "dispose" };

export type EngineResponse =
  | { id: number; ok: true; data: unknown }
  | { id: number; ok: false; error: string };
