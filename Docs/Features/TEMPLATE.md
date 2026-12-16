# AC-NNN — Feature name

Copy this file to `AC-NNN-<feature-slug>.md` (for example, `AC-002-arabic-tokenization.md`). Replace the prompts with feature-specific information; use `Not applicable` where needed. Keep lifecycle status in the [build queue](../Roadmap.md#build-queue-source-of-truth-for-status), not in this file.

- **Roadmap ID:** `AC-NNN`
- **Branch:** `feat/ac-nnn-feature-slug`
- **Dependencies:** List prerequisite IDs and link their feature records, or write `None`.
- **PR / merge reference:** Link the feature PR, or note that it has not yet been opened.

## Purpose and scope

Describe the user or integrator problem, the outcome, and what this feature deliberately does not cover.

## Behavior and design

Describe the affected layers, API or editor behavior, and relevant failure or compatibility constraints. For Arabic behavior, show representative input and expected output, including original UTF-16 ranges, RTL/mixed text, or dictionary limitations where applicable. Explain any storage, network, licensing, or privacy impact.

## Usage or reproduction

Provide the steps or minimal example needed to exercise the feature. Include setup, fixtures, and expected results.

## Gate and validation

Quote the feature gate from the roadmap. For each gate criterion, record the check used to verify it and what actually happened. Include exact commands, relevant fixture or environment details, and links to reports or PR checks when available.

| Criterion | Check or reproduction | Result and evidence |
| --- | --- | --- |
| Gate criterion | Command or manual steps | Pass / fail / not run; observations and link if available |

## Known limits and follow-up

List known limitations, unresolved findings, and links to related queue items or issues. Describe any rollout or rollback considerations if applicable.
