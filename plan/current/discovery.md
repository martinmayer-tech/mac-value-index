---
title: "Discovery - 0000001-device-model-contract"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000001-device-model-contract

> Created at the start of discovery (P0), before the first self-check answer.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `retrofit` |
| Detection signal | Source in `apps/` and `packages/`, no `plan/_archive/`, no `docs/about.md`, no overrides |
| Git pre-flight | Branch `claude/magical-davinci-nmrh8d`. The host allows this one push branch. No prior feature to merge. |
| Skills inbox | empty |
| Track | full |

## Mode Findings

### Retrofit

- Suggested version and source markers: `package.json` version `0.1.0`. No git tags. Run bumps to `0.2.0`.
- Entry points / stack: TypeScript 6, Node.js 22, pnpm workspace. CLI at `apps/backend/src/cli/main.ts`. Astro 7 site in `apps/web`. Vitest for tests.
- Candidate components: `packages/contracts` (zod schemas), `packages/scoring` (pure scoring), `apps/backend` (collect, score, report), `apps/web` (static site), `packages/config`. None has a `component.yml`.
- Data ownership: `apps/backend` writes `data/listings/`, `data/chips.json`, and `results/`. Humans write `profiles/`. `packages/contracts` owns every data file schema.
- API contracts: no HTTP API. The contract is the set of zod schemas in `packages/contracts`.
- Existing patterns: strict zod objects and `schemaVersion: 1` on every file. Golden tests cover scoring. A CI determinism check regenerates `results/` and fails on any diff.
- Tech debt surfaced: listings and results assume Apple silicon. `chipId` points at `data/chips.json`, which holds Apple chips only. `FORM_FACTORS` holds `desktop` and `laptop` only. The repo has no `product.yml` or `component.yml`.
- Baseline: `pnpm install --frozen-lockfile && pnpm test` in a clean clone. 20 files, 255 tests pass.
- Backlog: none open.
