<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Keep the reusable engine in framework-free `src/core`, WebAssembly execution in `src/worker`, and React demonstration code in `src/playground`; dependencies flow playground → worker → core so checking stays local and replaceable.
- Treat `public/dictionaries/ar.aff` and `ar.dic` as immutable upstream Ayaspell artifacts; update them only as complete, newly pinned upstream files with matching checksums and notices.

## Feature workflow

1. **Select the work.** Read the [build queue](Docs/Roadmap.md#build-queue-source-of-truth-for-status), its gate, and the dependency records in [Docs/Features](Docs/Features/). Work only on the requested feature. Confirm that its dependencies are `Done` on `dev`; if the feature is missing, its scope or gate is unclear, or a prerequisite is unmet, ask the maintainer before starting.
2. **Branch from `dev`.** `dev` is for integration and testing; `main` is production. Use the queue's exact branch slug for one feature, based on the latest agreed `dev` tip. If `dev` is missing, confirm the bootstrap base rather than silently branching from `main`. Preserve existing changes and never commit feature work directly to either core branch.
3. **Implement and test the gate.** Follow the roadmap's [architecture and language contract](Docs/Roadmap.md#architecture-and-language-contract). Keep check and suggest local and do not include document text or personal words in logs or telemetry. Keep lookup normalization separate from the original text and UTF-16 ranges. Update the engine interface, worker protocol, and consumers together when changing the API. Test changed behavior with focused fixtures; use real Hunspell/Ayaspell when a gate requires them, not a fake dictionary or word-specific exceptions.
4. **Document in the same PR.** Copy the [feature template](Docs/Features/TEMPLATE.md) to `Docs/Features/AC-NNN-<feature-slug>.md` (e.g. `AC-002-arabic-tokenization.md`). Include scope, behavior, dependencies, gate evidence, usage or reproduction steps, and known limits. Keep lifecycle status only in the roadmap. If behavior or usage changes, update the affected public documentation in the same PR.
5. **Validate and hand off.** Run the relevant Vitest tests (`bun run test` for the suite), `bunx tsc --noEmit` for type changes, `bun run lint` for code changes, and `bun run build` for build, worker-asset, or app integration changes. Run any additional browser, offline, accuracy, or performance check named in the feature gate. Record exact commands, results, and environment where relevant; explicitly report failed or unrun checks. Target the feature PR at `dev` and include the feature ID, feature record, and validation evidence.
6. **Keep the queue current.** Use the [roadmap status definitions](Docs/Roadmap.md#build-queue-source-of-truth-for-status) and submit shared status changes through PRs to `dev`. Link the completed feature record from its queue ID. `Done` takes effect only after the gate is met and the feature PR is merged into `dev`; the transition can land with that PR or in a follow-up roadmap-only PR. Do not treat an unmerged change as satisfying dependencies.

Only a separate release PR from `dev` may promote features to `main`. Do not push, merge, or promote without authorization, and never rewrite published Lovable-connected history.
