import type { Misspelling } from "./engine";

// Phase 1 needs only basic Arabic word extraction. The complete Arabic text rules,
// including diacritics, tatweel, URLs, and email addresses, belong to Phase 2.
const ARABIC_WORD_PATTERN = /[\u0621-\u063A\u0641-\u064A\u066E\u066F\u0671-\u06D3]+/g;

export function findRejectedWords(
  text: string,
  isAccepted: (word: string) => boolean,
): Misspelling[] {
  const rejected: Misspelling[] = [];

  for (const match of text.matchAll(ARABIC_WORD_PATTERN)) {
    const word = match[0];
    const start = match.index;

    if (!isAccepted(word)) {
      rejected.push({ start, end: start + word.length, word });
    }
  }

  return rejected;
}
