# Execution Plan - opencl-gpu-metric

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000010-opencl-gpu-metric
**Version:** 0.4.0
**Status:** active

## System today

`pnpm backend chips` reads Geekbench 6 Metal from Notebookcheck Apple GPU pages into `data/chips.json`. `classify` feeds `chip.geekbench.metal` to `@mvi/scoring` as the GPU input. The site copies `listing.chip.metal` and rescores custom weights with the same package. Labels say "Metal" throughout.

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-opencl-fields.md](requirements/req-001-opencl-fields.md) | `openCl` and `gpuBenchmark` schema fields |
| [req-002-chips-opencl.md](requirements/req-002-chips-opencl.md) | Chips command reads OpenCL |
| [req-003-opencl-scoring.md](requirements/req-003-opencl-scoring.md) | Scoring, reports, and CSV on OpenCL |
| [req-004-site-gpu-labels.md](requirements/req-004-site-gpu-labels.md) | Site labels and rescoring |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Coverage | Chips with Metal that also have OpenCL | 100% | Count in `chips.json` |
| NFR-002 | Reliability | Deterministic results | Byte-identical on rerun | CI determinism step |
| NFR-003 | Compatibility | Older results parse and render | All three snapshots build | Site build and e2e |
| NFR-004 | Security | No new dependency or host | Zero added | Lockfile diff |

## API Summary

No HTTP API. Module and data file changes only.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| module | `@mvi/contracts` `gpuBenchmarkSchema` | GPU API enum | opencl-gpu-metric |
| module | `@mvi/scoring` `ScoreInput.gpu` | GPU input, was `metal` | opencl-gpu-metric |

## Data Model Summary

The full schema is in `apps/backend/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Chip variant | backend | `geekbench.openCl` | Listings point at `id` |
| Result listing chip | backend | `openCl` | Copied from the chip |
| Results | backend | `gpuBenchmark` | One per snapshot |

## Component Interactions

```mermaid
flowchart LR
    A[Notebookcheck Apple GPU pages] --> B[chips command]
    B --> C[data/chips.json]
    C --> D[score]
    D --> E[results/date/results.json]
    E --> F[web build]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Schema change: new fields | `packages/contracts/src/contracts.test.ts` | U1 |
| Public interface change: `ScoreInput.gpu` | `packages/scoring/src/score.test.ts` | U3 |
| Output change: OpenCL in chips | `apps/backend/src/chips/chips.test.ts` | U2 |
| Output change: results and reports | `apps/backend/src/scoring/golden.test.ts`, `mac-regression.test.ts`, `build-results.test.ts` | U3 |
| Output change: site labels | `apps/web/e2e/site.spec.ts`, `apps/web/src/lib/view-state.test.ts` | U4 |
| Path move | none found | none |
| Workflow job edit | none found | none |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `packages/contracts/src/chips.ts` | 0190108 | U1 |
| `packages/contracts/src/results.ts` | 0190108 | U1 |
| `packages/contracts/src/constants.ts` | 8f9ade6 | U1 |
| `packages/contracts/src/common.ts` | 8f9ade6 | U1 |
| `apps/backend/src/chips/notebookcheck.ts` | a161d21 | U2 |
| `apps/backend/src/chips/build-chips.ts` | a161d21 | U2 |
| `data/chips.json` | 0190108 | U2 |
| `packages/scoring/src/score.ts` | f8d64ac | U3 |
| `apps/backend/src/scoring/build-results.ts` | 08c4c35 | U3 |
| `apps/backend/src/report/csv.ts` | 6cf3e18 | U3 |
| `apps/backend/src/report/markdown.ts` | b1aa393 | U3 |
| `results/2026-12-06/` | 8f9ade6 | U3 |
| `apps/web/src/lib/ranking-data.ts` | f8d64ac | U4 |
| `apps/web/src/lib/view-state.ts` | f8d64ac | U4 |
| `apps/web/src/components/FindMac.tsx` | e5d65c2 | U4 |
| `apps/web/src/pages/methodology.astro` | 02110b0 | U4 |
| `apps/web/src/pages/sources.astro` | 02110b0 | U4 |
| `docs/`, `README.md`, `profiles/` | 8f9ade6 | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `packages/contracts/src/` | 1 | Every unit reads the new fields | `packages/contracts/dist/` |
| U2 | U1 | `apps/backend/src/chips/`, `data/chips.json` | 2 | Needs `openCl` on the chip schema | `apps/backend/dist/` |
| U3 | U2 | `packages/scoring/`, `apps/backend/src/scoring/`, `apps/backend/src/report/`, `results/` | 3 | Needs refreshed chips | `apps/backend/dist/` |
| U4 | U3 | `apps/web/` | 4 | Needs regenerated results | `apps/web/dist/` |
| U5 | U4 | `docs/`, `README.md`, `profiles/` | 5 | Documents what U1 to U4 built | none |

U5 is the living docs unit.

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Notebookcheck keeps OpenCL on Apple GPU pages | Mac listings drop out of GPU-weighted rankings |

## Open Questions

None.
