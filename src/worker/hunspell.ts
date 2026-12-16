import { loadModule } from "hunspell-asm";

export interface HunspellChecker {
  spell(word: string): boolean;
  suggest(word: string): string[];
  dispose(): void;
}

/** Load the actual Hunspell WebAssembly module and mount unmodified dictionary bytes. */
export async function createHunspell(
  affBytes: Uint8Array,
  dicBytes: Uint8Array,
): Promise<HunspellChecker> {
  const factory = await loadModule();
  const affPath = factory.mountBuffer(affBytes, "ar.aff");
  const dicPath = factory.mountBuffer(dicBytes, "ar.dic");
  const hunspell = factory.create(affPath, dicPath);
  let disposed = false;

  return {
    spell: (word) => hunspell.spell(word),
    suggest: (word) => hunspell.suggest(word).slice(0, 7),
    dispose: () => {
      if (disposed) return;
      disposed = true;
      hunspell.dispose();
      factory.unmount(affPath);
      factory.unmount(dicPath);
    },
  };
}
