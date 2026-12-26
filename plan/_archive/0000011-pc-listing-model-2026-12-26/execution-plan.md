# Execution Plan - pc-listing-model

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000011-pc-listing-model
**Version:** 0.5.0
**Status:** active

## System today

A listing names one Apple chip by `chipId`. `buildResults` looks the chip up in `data/chips.json`, copies its figures onto the result listing, and scores it. `@mvi/scoring` needs a bandwidth for every input. `data/pc-parts.json` holds 15 CPUs and 12 GPUs, and no code reads it at score time. The site reads `listing.chip` on every row.

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-pc-hardware-fields.md](requirements/req-001-pc-hardware-fields.md) | PC hardware fields and the hardware rule |
| [req-002-gpu-only-share.md](requirements/req-002-gpu-only-share.md) | GPU-only share for a null bandwidth |
| [req-003-pc-scoring.md](requirements/req-003-pc-scoring.md) | PC scoring, names, and reports |
| [req-004-site-pc-guard.md](requirements/req-004-site-pc-guard.md) | Site build error for PC rows |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Compatibility | Mac-only results keep their bytes | No diff in `results/` | CI determinism step and golden tests |
| NFR-002 | Reliability | Mixed snapshots score the same each run | Equal output on rerun | Unit test |
| NFR-003 | Compatibility | Older data parses | All committed files | `pnpm backend validate` |
| NFR-004 | Security | No new dependency or host | Zero added | Lockfile diff |

## API Summary

No HTTP API. Module and data file changes only.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| module | `@mvi/contracts` `hardwareIssues` | Hardware rule per class | pc-listing-model |
| module | `@mvi/scoring` `ScoreInput.memoryBandwidthGbPerSec` | Now nullable | pc-listing-model |
| module | backend `buildResults(snapshot, chips, profiles, parts)` | Takes the parts table | pc-listing-model |

## Data Model Summary

The full schema is in `apps/backend/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Listing | backend | `chipId`, `cpuId`, `gpuId` | Points at a chip or two parts |
| Result listing | backend | `chip`, `parts` | Copied from the chip or the parts |
| Results | backend | `pcParts` | Parts used, with sources |

## Component Interactions

```mermaid
flowchart LR
    A[data/listings snapshot] --> D[score]
    B[data/chips.json] --> D
    C[data/pc-parts.json] --> D
    D --> E[results/date/results.json]
    E --> F[report and CSV]
    E --> G[web build guard]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Schema change: new fields and rule | `packages/contracts/src/contracts.test.ts`, `results.test.ts` | U1 |
| Public interface change: nullable bandwidth | `packages/scoring/src/score.test.ts` | U2 |
| Public interface change: `buildResults` parts argument | `build-results.test.ts`, `golden.test.ts`, `mac-regression.test.ts`, `opencl-scoring.test.ts` | U3 |
| Output change: PC names | `apps/backend/src/scoring/text.test.ts`, `apps/backend/src/report/report.test.ts` | U3 |
| Output change: site guard | `apps/web/src/lib/load-results.test.ts` | U4 |
| Path move | none found | none |
| Workflow job edit | none found | none |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `packages/contracts/src/listings.ts` | 8f9ade6 | U1 |
| `packages/contracts/src/results.ts` | 2273b4d | U1 |
| `packages/scoring/src/score.ts` | 2273b4d | U2 |
| `apps/backend/src/scoring/build-results.ts` | 2273b4d | U3 |
| `apps/backend/src/scoring/text.ts` | 6cf3e18 | U3 |
| `apps/backend/src/report/csv.ts` | 2273b4d | U3 |
| `apps/backend/src/report/markdown.ts` | 2273b4d | U3 |
| `apps/backend/src/cli/commands.ts` | 2273b4d | U3 |
| `apps/web/src/lib/load-results.ts` | 02110b0 | U4 |
| `docs/`, `README.md` | 2273b4d | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `packages/contracts/src/` | 1 | Every unit reads the new fields | `packages/contracts/dist/` |
| U2 | U1 | `packages/scoring/src/` | 2 | Reads the contracts build | `packages/scoring/dist/` |
| U3 | U2 | `apps/backend/src/` | 3 | Needs the nullable bandwidth | `apps/backend/dist/` |
| U4 | U1 | `apps/web/src/lib/` | 4 | Typecheck needs U1. Runs after U3 to keep one build | `apps/web/dist/` |
| U5 | U4 | `docs/`, `README.md`, `apps/backend/docs/` | 5 | Documents what U1 to U4 built | none |

U5 is the living docs unit.

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | No vetted source states a PC laptop's memory bandwidth | ADR-0012 can move PCs to the full split |

## Open Questions

None.
