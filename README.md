# Arabic Spell Checker — Phase 1

A real, local Arabic spelling engine proof using **Hunspell WebAssembly** and the **unmodified Ayaspell Arabic dictionary**. The React page is only a playground; the engine runs asynchronously in a Web Worker and never sends the checked text to a server.

See the [product roadmap and build queue](Docs/Roadmap.md) and the [engine proof feature record](Docs/Features/AC-001-engine-proof.md).

## Run

Use [Bun](https://bun.sh/) to install the pinned dependencies and run development commands. Use Node.js 22.12 or newer for the production server.

```sh
bun install --frozen-lockfile
bun run dev
```

Open the local URL printed by Vite. The page loads `public/dictionaries/ar.aff` and `ar.dic`, then reports engine load time and check time.

## Build and serve

```sh
bun run build
bun run start
```

Vite and TanStack Start build the React playground; Tailwind compiles its CSS, and Nitro packages the result as a standalone Node.js server. The start script runs `node .output/server/index.mjs`. Deploy the entire `.output` directory so the server can serve the browser bundle, worker, and dictionary files. The server defaults to port `3000`; set `PORT` and `HOST` as needed. No API keys, database, or external checking service are required.

On the running build, open `/`, confirm both dictionary URLs load, and check `الكتاب في المدرصة`: `الكتاب` should be accepted and `المدرسة` should appear as a suggestion for `المدرصة`. The server delivers the assets; spelling and suggestions run in the browser worker.

## Verify the Phase 1 acceptance cases

```sh
bunx vitest run src/test/phase1-engine.test.ts
```

The test uses the actual dictionary and asserts that:

- `المدرصة` is rejected and `المدرسة` appears in its suggestions.
- `الكتاب` is accepted.

## Current API

`src/core/engine.ts` defines the framework-free Phase 1 boundary. `src/worker/client.ts` exposes its browser implementation:

```ts
const engine = createWorkerEngine();
await engine.init({ affUrl: "/dictionaries/ar.aff", dicUrl: "/dictionaries/ar.dic" });
const rejected = await engine.check("الكتاب في المدرصة");
const suggestions = await engine.suggest("المدرصة"); // at most 7
await engine.dispose();
```

`check` returns `{ start, end, word }` entries with UTF-16 positions in the original string. Phase 1 intentionally contains only basic Arabic word extraction. Full Arabic text rules, caching, personal dictionaries, ignore lists, the measurement corpus, the editor adapter, and offline installation are not included yet.

## Structure

- `src/core`: framework-free types and basic word extraction; no React or DOM imports.
- `src/worker`: Hunspell WebAssembly, dictionary loading, worker protocol, and async client.
- `src/playground`: React demonstration only.
- `public/dictionaries`: untouched Ayaspell files and their notices.

Dependencies flow one way: playground → worker → core. The worker also imports the core, but the core imports neither.

## Dictionary provenance and integrity

Ayaspell is authored by Mohamed Kebdani and maintained by Taha Zerrouki. The files were copied without modification from the LibreOffice dictionary package at commit `79195b017e6d70151337856c59e7d13d311d6630`. See `public/dictionaries/SOURCE.txt`, `AUTHORS.txt`, `COPYING.txt`, and `MPL-1.1.txt`.

SHA-256 of the tracked Git blobs (Windows checkouts that convert LF to CRLF will have different working-file hashes):

- `ar.aff`: `cec30b8621001e49618feb05aec1984c5fcfbf7d2ec309901d5cbf66585217a3`
- `ar.dic`: `2a3e5367f61c1583734db9d66734f5603e6be5c2d227cf5c5cd7e4ca586e34fe`

The dictionary is used under its MPL 1.1 option. Project code is MIT licensed. See `LICENSE` and `THIRD_PARTY_NOTICES.md`.

## Known Phase 1 limits

This is an engine proof, not the finished editor. It has no rich-text underlining, personal dictionary, ignore list, accuracy corpus, installable offline shell, or Windows packaging. Dictionary behavior is reported as Hunspell returns it; no special cases or replacement word list are used.
