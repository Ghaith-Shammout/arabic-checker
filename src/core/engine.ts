export interface DictionarySource {
  affUrl: string;
  dicUrl: string;
}

export interface Misspelling {
  start: number;
  end: number;
  word: string;
}

/**
 * Phase 1 engine boundary. Personal dictionaries and ignore lists are added in Phase 2.
 * All implementations keep checking asynchronous and off the UI thread.
 */
export interface SpellEngine {
  init(dictionary: DictionarySource): Promise<number>;
  check(text: string): Promise<Misspelling[]>;
  suggest(word: string): Promise<string[]>;
  dispose(): Promise<void>;
}
