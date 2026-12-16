# Offline Arabic spell checker engine

16 December 2026

## Assumptions

- Open source, Spelling and grammar checker, Modern Standard Arabic, fully offline.
- Solution will be integrated with own "Windows app" editor, not a Microsoft Word add-in or system-wide checking.
- No neural model if not required.
- The core started in TypeScript, not Rust or C++. A native port can come later, checked against the same test files.
- Farahidi (https://github.com/forzagreen/farahidi) can be used to enhance this application.

## Part 1: Project brief

Build an open-source Arabic spell checking **engine** that word processors and text editors can integrate, online and offline. The engine is the product. The web app you build is only a playground to demonstrate and test it.

### Scope

- In: spelling of Modern Standard Arabic, suggestions, personal dictionary, ignore list.
- Out: grammar, style, diacritization, dialects, neural models, user accounts, any backend or database, any network call for checking.

### Architecture

- `core`: framework-free TypeScript. No React, DOM or editor imports.
- `worker`: runs Hunspell (WebAssembly) in a Web Worker. Start with the `hunspell-asm` package behind an interface, so the engine can be replaced.
- `dictionary`: the Ayaspell Arabic `ar.aff` and `ar.dic` files, loaded as static assets.
- `adapter-prosemirror`: a ProseMirror plugin that uses only the core's public API.
- `playground`: a React app that uses the adapter.

Keep these as separate folders with one-way dependencies: playground, then adapter, then core and worker.

### Public API

- `init(dictionary)`
- `check(text)` returns a list of `{ start, end, word }`, with positions as UTF-16 indices into the original text
- `suggest(word)` returns up to 7 strings
- `addWord(word)`, `ignoreWord(word)`, `removeWord(word)`
- `dispose()`

All calls are asynchronous.

### Arabic text rules

- A word may contain diacritics (U+064B to U+0652, U+0670) and tatweel (U+0640). Strip them for lookup only. Never change the user's text, and report positions in the original.
- Do not merge أ, إ, آ and ا, or ة and ه, or ى and ي. These differences are what we are checking.
- Skip non-Arabic words, numbers, URLs and email addresses.
- The whole interface is right to left, with mixed Arabic and English handled correctly.

### Rules for you

- Do not write your own spelling rules or a fake word list in place of the real dictionary.
- Do not edit the dictionary files.
- If something cannot be done in this environment, such as loading WebAssembly in a worker, stop and tell me. Do not simulate it.
- License our code under MIT. Keep the dictionary under its MPL option, with its license and credits in the repository. List all third-party licenses.
- Build only the phase I ask for.

## Part 2: Phases

### Phase 1: Engine proof

Tasks:

- Set up the folder structure.
- Load the dictionary and Hunspell in a Web Worker.
- Build a plain page: a text box, a Check button and a list of rejected words with suggestions.
- Show load time and time per check.

Done when: المدرصة is rejected with المدرسة among the suggestions, الكتاب is accepted, and the page stays responsive while loading.

### Phase 2: Core library

Tasks:

- Implement the public API, tokenizer and Arabic text rules.
- Cache results for repeated words.
- Generate suggestions only when asked. Rank hamza, ة/ه and ى/ي fixes first.
- Store the personal dictionary locally.

Done when: unit tests cover diacritics, tatweel, mixed Arabic and English, punctuation and positions.

### Phase 3: Test set and measurement

Tasks:

- Add a test file of labelled words, easy to extend.
- Seed it with these correct words: الكتاب، المدرسة، وبالمدرسة، وسيكتبونها، فأعطيناكموه، مسؤول
- Seed it with these errors: المدرصة، الى، هاذه، لاكن، ذالك، اللذي
- Add a script that reports false alarms, missed errors and suggestion accuracy (correct answer in top 1 and top 5).

Done when: the report runs with one command. Some of these words are known to fail with the current dictionary. Report them honestly and do not add special cases to pass.

### Phase 4: ProseMirror adapter and playground

Tasks:

- Underline errors with decorations, without changing the document.
- Check whole paragraphs, so a word with mixed formatting stays one word. Recheck only changed paragraphs.
- Show a menu on click with suggestions, Ignore and Add to dictionary.
- Discard results that arrive for text that has since changed.

Done when: typing stays smooth in a 10,000 word document, and replacing a word keeps its formatting and works with undo.

### Phase 5: Offline and release

Tasks:

- Make the playground installable and fully usable offline after the first load.
- Write a README with setup, API reference, integration example, known limits and licenses.
- Add instructions for building the packages outside Lovable.

Done when: with the network off, a reload still checks and suggests.

## End goal

A developer can add Arabic spell checking to an editor in a few lines of code. It runs entirely on the user's device, has a measured accuracy report, and is documented and openly licensed.
