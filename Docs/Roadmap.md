# Arabic Checker Roadmap

## Product

Arabic Checker is an open-source, on-device spelling engine for Modern Standard Arabic (MSA). Editor developers integrate the asynchronous TypeScript API; writers get spelling feedback and suggestions without sending their text off-device. The engine is the product. The React playground demonstrates and tests it, and ProseMirror is the first planned editor adapter.

The first release covers spelling, on-demand suggestions, a local personal dictionary, session-scoped ignores, and an installable playground that works offline after the first successful load. Grammar, style, automatic diacritization, dialects, neural models, accounts, and a checking backend are out of scope for this release. A first-party Windows editor is a future integration target, not a release dependency; a Word add-in and system-wide checking are not planned. Evaluate Farahidi only if measured gaps justify separate work and its licensing and offline fit are established.

## Architecture and language contract

- **Core:** [`src/core`](../src/core) owns framework-free types and Arabic text policy. It imports no React, DOM, worker, or editor code.
- **Worker:** [`src/worker`](../src/worker) exposes the async browser engine and runs Hunspell WebAssembly against pinned [Ayaspell assets](../public/dictionaries/SOURCE.txt). The app can fetch static assets at setup; it does not send document text or personal words to servers or telemetry.
- **Integrations:** The current [React playground](../src/playground/SpellPlayground.tsx) calls the worker client. The planned ProseMirror adapter takes a `SpellEngine` instance through the public core contract; the playground supplies the worker-backed implementation. The adapter does not import worker internals.
- **Public API:** [`SpellEngine`](../src/core/engine.ts) currently exposes `init(dictionary)` (returns load duration in ms), `check(text)`, `suggest(word)`, and `dispose()`. The queue adds `addWord(word)`, `ignoreWord(word)`, and `removeWord(word)`. Calls stay async; `check` returns `{ start, end, word }` with zero-based, end-exclusive UTF-16 offsets into the original input, and `suggest` returns at most seven strings.
- **Arabic lookup policy:** AC-002 adds lookup-only removal of harakat (`U+064B`–`U+0652`), superscript alef (`U+0670`), and tatweel (`U+0640`). Preserve the original token and offsets, and do not fold `أ/إ/آ/ا`, `ة/ه`, or `ى/ي`. Skip non-Arabic words, numbers, URLs, and email addresses; maintain RTL layout and mixed-direction text. Ayaspell is the spelling authority; do not patch corpus failures with hard-coded exceptions or replacement word lists.
- **Licensing:** Project code is MIT. Keep the upstream Ayaspell pair intact under its MPL 1.1 option with its pinned source, checksums, and [third-party notices](../THIRD_PARTY_NOTICES.md).

Today the `/` route renders an RTL textarea demo with load/check timings and a rejected-word list. It eagerly requests suggestions for the list. The core extractor is basic; the full Arabic lookup policy above, caching, personal lexicon, measurement runner, editor adapter, and offline reload are not implemented.

## Build queue (source of truth for status)

Rows are ordered so prerequisites appear first. `Depends on` lists direct prerequisites; start a queued feature only after each listed feature is `Done` on `dev`. Independent ready features may run in parallel. IDs are stable. Sizes are relative: **S** is localized, **M** spans a few components or requires new fixtures, and **L** requires substantial integration or browser validation. Each **Gate** is feature-specific acceptance evidence, in addition to the [agent workflow](../AGENTS.md#feature-workflow).

| ID | Short description | Branch slug | Depends on | Size | Gate | Status |
| --- | --- | --- | --- | --- | --- | --- |
| [AC-001](Features/AC-001-engine-proof.md) | Prove local Hunspell WASM and Ayaspell in an RTL demo. | `feat/ac-001-engine-proof` | — | M | Real WASM/dictionary regression cases cover rejection of `المدرصة`, suggestion of `المدرسة`, and acceptance of `الكتاب`. `/` renders the worker-backed demo with load and check timings; the textarea remains editable during loading. | Done |
| AC-002 | Tokenize MSA and normalize only for lookup in check and suggest. | `feat/ac-002-arabic-tokenization` | AC-001 | M | Fixtures verify harakat, superscript alef, tatweel, distinct letters, punctuation, and skipped URLs, emails, numbers and non-Arabic words. With emoji and mixed Arabic/English before a match, `text.slice(start, end)` equals the original token including its marks. | Queued |
| AC-003 | Create a labelled spelling corpus and reproducible baseline report. | `feat/ac-003-spelling-corpus` | AC-002 | M | One documented command runs the production spelling and suggestion logic with real Ayaspell, identifies the dictionary pin, and reports false alarms, missed errors, and top-1/top-5 hits with denominators. Publish a baseline with known failures intact. | Queued |
| AC-004 | Cache repeated lookups and request suggestions only when opened. | `feat/ac-004-caching-and-lazy-suggestions` | AC-002 | M | Repeated equivalent lookup tokens reuse a bounded cache without losing any original spans; a check with rejected words makes zero suggestion calls until the user asks. Engine disposal or dictionary replacement cannot reuse stale results. | Queued |
| AC-005 | Rank Hunspell candidates for common Arabic orthographic confusions. | `feat/ac-005-arabic-suggestion-ranking` | AC-003, AC-004 | M | Tests cover priority for hamza/alef, `ة/ه`, and `ى/ي` corrections without folding letters in lookup or inventing candidates. Rank before the seven-item public cap, preserve Hunspell order on ties, and record top-1/top-5 before and after against the same corpus and dictionary pin. | Queued |
| AC-006 | Add a local personal dictionary and session-scoped ignore API. | `feat/ac-006-personal-dictionary-and-ignore` | AC-004 | M | Added words and removals persist across engine recreation and browser reload; ignore suppresses highlights for the current engine session only. No mutation leaves stale cached results, removal does not suppress valid Ayaspell words, and storage failures are surfaced. | Queued |
| AC-007 | Add incremental ProseMirror spelling decorations. | `feat/ac-007-prosemirror-decorations` | AC-004 | L | A word split by inline formatting is checked as one; edits recheck only affected paragraphs, including splits and joins. Stale results never decorate newer text, and checking does not change document content or editor history. | Queued |
| AC-008 | Add a suggestion, ignore, and add-to-dictionary menu to the editor demo. | `feat/ac-008-editor-corrections` | AC-005, AC-006, AC-007 | L | Mouse and keyboard can open the menu in mixed-direction text. Applying a suggestion preserves surrounding and applicable word formatting and undoes in one step; stale menus cannot edit changed text. On a documented Chromium setup, the 10,000-word fixture records p95 keydown-to-next-paint at most 50 ms over 100 typing edits with checking enabled. | Queued |
| AC-009 | Make the playground installable and support offline reload. | `feat/ac-009-offline-playground` | AC-008 | L | On first load the editor remains editable while the worker initializes. After asset setup, install in a supported browser, disable the network, reload, and check and suggest using the built worker, WASM and both dictionary files. A clean profile without cached assets shows an explicit offline-unavailable state. | Queued |
| AC-010 | Prepare a reproducible engine and adapter release. | `feat/ac-010-release-readiness` | AC-009 | M | Build outside Lovable from a clean checkout, run the documented integration example and offline smoke test against the built output, and verify shipped dictionary hashes and notices. Publish setup, API, known limits, and measured accuracy in the release documentation. | Queued |

- **Queued:** Not started; may be waiting on prerequisites.
- **In progress:** Work is active on the named feature branch.
- **In review:** The feature PR is open against `dev`.
- **Blocked:** An active feature cannot proceed; link the blocker in the queue row.
- **Done:** The gate is met, feature documentation is present, and the feature is merged into `dev`. AC-001 is the inherited baseline already in `dev`'s starting history; its record explains the legacy branch slug and the limits of existing evidence. `Done` does not mean released to `main`.

### Initial corpus for AC-003

- Accepted examples: `الكتاب`, `المدرسة`, `وبالمدرسة`, `وسيكتبونها`, `فأعطيناكموه`, `مسؤول`.
- Error → expected correction: `المدرصة` → `المدرسة`, `الى` → `إلى`, `هاذه` → `هذه`, `لاكن` → `لكن`, `ذالك` → `ذلك`, `اللذي` → `الذي`.
- Support multiple valid corrections where appropriate. Divide false alarms by accepted-labelled cases and missed errors by error-labelled cases. For top-1/top-5, use all error-labelled cases as the denominator; a missed error or missing suggestion is not a hit. Report this seed as a baseline, not a representative accuracy estimate.

## Integration and release

`dev` is the development and integration-testing branch. Start each feature on its own branch from `dev`, merge it back to `dev` through a PR, and include a feature record in [`Docs/Features`](Features/) using the [template](Features/TEMPLATE.md).

`main` is the production branch. Promote a tested `dev` revision through a separate `dev` → `main` release PR after verifying all included feature gates and the release checks. Do not send feature PRs directly to `main` or rewrite published history.
