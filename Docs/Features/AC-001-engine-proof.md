# AC-001 — Local spelling engine proof

- **Roadmap ID:** [AC-001](../Roadmap.md#build-queue-source-of-truth-for-status)
- **Branch:** `feat/ac-001-engine-proof` is a retrospective slug. The proof predates the feature-branch workflow and is inherited from commit `fae1150`.
- **Dependencies:** None.
- **PR / merge reference:** Commit `fae1150` (`Initialized Hunspell engine`); no feature PR is recorded here.

## Purpose and scope

Prove that a browser can run a real Arabic spelling dictionary locally, without running Hunspell on the UI thread or sending typed text to a checking service. The RTL textarea is an engine demo, not a rich-text editor.

## Behavior and design

The [playground](../../src/playground/SpellPlayground.tsx) creates the [worker client](../../src/worker/client.ts). The [worker](../../src/worker/spell.worker.ts) fetches the two static dictionary assets, loads [Hunspell WASM](../../src/worker/hunspell.ts), and answers asynchronous `init`, `check`, `suggest`, and `dispose` calls from the [core contract](../../src/core/engine.ts). Checking uses [basic Arabic word extraction](../../src/core/arabic.ts) and returns original text spans as UTF-16 offsets. For example, `الكتاب في المدرصة` yields the rejected word `المدرصة` at `[10, 17)`, with `المدرسة` among the dictionary suggestions.

The UI shows load and check durations; check duration excludes suggestion fetching. It ignores results for text that has since been edited, and surfaces initialization/check errors rather than simulating a dictionary. The original dictionary and license are recorded in [Ayaspell provenance](../../public/dictionaries/SOURCE.txt).

## Usage or reproduction

1. Follow the [README setup](../../README.md#run) and open `/`.
2. While the dictionary loads, verify the textarea remains editable. When checks are enabled, enter `الكتاب في المدرصة` and run the check.
3. Confirm that `الكتاب` is not flagged, `المدرصة` is flagged, the suggestions include `المدرسة`, and both timing fields are populated.

## Gate and validation

> Real WASM/dictionary regression cases cover rejection of `المدرصة`, suggestion of `المدرسة`, and acceptance of `الكتاب`. `/` renders the worker-backed demo with load and check timings; the textarea remains editable during loading.

| Criterion | Check or reproduction | Result and evidence |
| --- | --- | --- |
| Real dictionary acceptance and suggestions | `bunx vitest run src/test/phase1-engine.test.ts` | The [existing regression tests](../../src/test/phase1-engine.test.ts) exercise real dictionary bytes and WASM in Node, not the browser worker. Not rerun for this retrospective. |
| Root route and worker-backed timing demo | `bunx vitest run src/test/app-routing.test.tsx`, then reproduce the browser steps above | The [routing test](../../src/test/app-routing.test.tsx) checks route matching only. The worker and timings are wired in the playground source; browser rendering and responsiveness were not re-tested for this retrospective. AC-009 includes a first-load browser check for the release playground. |
| Dictionary integrity | Hash the raw tracked blobs and compare with the [README SHA-256 values](../../README.md#dictionary-provenance-and-integrity). | Both tracked blobs match the published hashes. A Windows CRLF checkout can have different raw working-file hashes. |

## Known limits and follow-up

The baseline loads assets before checking and does not guarantee offline reload. It has no complete Arabic tokenization, on-demand UI suggestions, personal lexicon, corpus report, or editor integration. Follow-ups are tracked in the [build queue](../Roadmap.md#build-queue-source-of-truth-for-status).
