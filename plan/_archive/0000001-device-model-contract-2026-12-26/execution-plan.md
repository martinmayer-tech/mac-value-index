# Execution Plan - device-model-contract

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000001-device-model-contract
**Version:** 0.2.0
**Status:** active

## System today

The repo is a retrofit. `packages/contracts` holds strict zod schemas for every data file. `apps/backend` collects listings from four Mac sources, scores them, and writes `results/`. Every listing points at an Apple chip through `chipId`. This run adds a device class and an OS to each listing and leaves the scores alone.

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-device-class-os-fields.md](requirements/req-001-device-class-os-fields.md) | Listings carry a device class and an OS |
| [req-002-adapters-set-device-fields.md](requirements/req-002-adapters-set-device-fields.md) | Mac adapters set both fields |
| [req-003-mac-rankings-unchanged.md](requirements/req-003-mac-rankings-unchanged.md) | Mac rankings stay identical |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Score run time | Within 10% of the baseline | Wall clock of `pnpm backend score` before and after |
| NFR-002 | Security | No new dependency or network host | Zero added | `pnpm-lock.yaml` diff |
| NFR-003 | Reliability | Deterministic results | Two score runs give byte-identical files | CI determinism check |

## API Summary

No HTTP API. The contract is the `@mvi/contracts` module.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| module | `@mvi/contracts` `listingSchema` | Adds `deviceClass` and `os` | device-model-contract |

## Data Model Summary

The full schema is in `apps/backend/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Listing | backend | `id`, `deviceClass`, `os`, `chipId` | Points at a chip variant |
| Result listing | backend | Listing fields plus `chip` | Extends Listing |

## Component Interactions

```mermaid
flowchart LR
    A[backend adapters] -->|raw listings| B[normalise]
    B -->|Listing| C[snapshot file]
    C -->|parse with contracts| D[score]
    D -->|results.json| E[web]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Schema change: listing fields | `packages/contracts/src/contracts.test.ts` | U1 |
| Schema change: raw listing fields | `apps/backend/src/collect/adapters/apple.test.ts` | U2 |
| Schema change: raw listing fields | `apps/backend/src/collect/adapters/third-party.test.ts` | U2 |
| Schema change: raw listing fields | `apps/backend/src/collect/collect.test.ts` | U2 |
| Output change: result listing fields | `apps/backend/test/golden/results.json` | U3 |
| Output change: result listing fields | `apps/backend/src/scoring/build-results.test.ts` | U3 |
| Output change: result listing fields | `apps/web/test/fixtures/` | none found |
| Path move | none found | none |
| Workflow job edit | none found | none |
| New test file | `vitest.config.ts` picks up `*.test.ts` | U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `packages/contracts/src/constants.ts` | d126fac | U1 |
| `packages/contracts/src/common.ts` | d126fac | U1 |
| `packages/contracts/src/listings.ts` | 0190108 | U1 |
| `packages/contracts/src/samples.ts` | 0190108 | U1 |
| `packages/contracts/src/contracts.test.ts` | 082384c | U1 |
| `apps/backend/src/collect/types.ts` | 6cf3e18 | U2 |
| `apps/backend/src/collect/normalise.ts` | 6cf3e18 | U2 |
| `apps/backend/src/collect/adapters/apple-uk-new.ts` | d126fac | U2 |
| `apps/backend/src/collect/adapters/apple-uk-refurbished.ts` | 6cf3e18 | U2 |
| `apps/backend/src/collect/adapters/hoxton-macs.ts` | 4d47fa7 | U2 |
| `apps/backend/src/collect/adapters/macfinder.ts` | 4d47fa7 | U2 |
| `apps/backend/src/collect/adapters/apple.test.ts` | 4d47fa7 | U2 |
| `apps/backend/src/collect/adapters/third-party.test.ts` | 4d47fa7 | U2 |
| `apps/backend/src/collect/collect.test.ts` | 6cf3e18 | U2 |
| `apps/backend/test/golden/results.json` | 6cf3e18 | U3 |
| `apps/backend/src/scoring/mac-regression.test.ts` | new | U3 |
| `results/2026-12-06/results.json` | 227008e | U3 |
| `docs/mac-value-index-system-overview.md` | 00a9a6e | U4 |
| `docs/mac-value-index-backend.md` | 00a9a6e | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `packages/contracts/src/` | 1 | Every other unit imports the new schema | `packages/contracts/dist/` |
| U2 | U1 | `apps/backend/src/collect/` | 2 | none | `apps/backend/dist/` |
| U4 | U1 | `docs/` | 2 | none | none |
| U3 | U2 | `apps/backend/test/golden/`, `apps/backend/src/scoring/`, `results/` | 3 | Needs the adapter output from U2 to regenerate results | `apps/backend/dist/` |

U4 is the living docs unit. It writes `docs/mac-value-index-system-overview.md` and `docs/mac-value-index-backend.md`.

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The site reads result listings only through the schema | The site build fails and needs a type fix |

## Open Questions

None.
