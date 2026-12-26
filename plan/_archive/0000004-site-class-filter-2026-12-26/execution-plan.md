# Execution Plan - site-class-filter

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000004-site-class-filter
**Version:** 0.6.0
**Status:** active

## System today

`loadSnapshots` and the content schema narrow every listing to one with a chip and refuse PC rows. Pages read `listing.chip`. The find island filters by many fields but not by device class or OS. Custom scoring drops rows with no bandwidth.

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-neutral-hardware-view.md](requirements/req-001-neutral-hardware-view.md) | One hardware view per listing |
| [req-002-class-threshold.md](requirements/req-002-class-threshold.md) | Hide a class below 20 ranked listings |
| [req-003-class-os-filter.md](requirements/req-003-class-os-filter.md) | Class and OS filters |
| [req-004-pc-custom-scoring.md](requirements/req-004-pc-custom-scoring.md) | PC rows under custom weights |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Compatibility | Mac pages render as before | e2e suite passes | Playwright |
| NFR-002 | Accessibility | New controls pass axe | 0 violations | Site checks |
| NFR-003 | Agreement | Custom weights reproduce published ranks | Every rank | Unit test |
| NFR-004 | Security | No new dependency or host | Zero added | Lockfile diff |

## API Summary

No HTTP API. Module changes only.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| module | web `siteResults` | Hardware view and class threshold | site-class-filter |
| module | web `ViewState.deviceClass`, `ViewState.os` | New filters, URL keys `class` and `os` | site-class-filter |

## Data Model Summary

No contract change. The site types live in `apps/web/src/lib/load-results.ts`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Site listing | web | `hardware` | Built from `chip` or `parts` |
| Site results | web | `hiddenClasses` | Built from results |

## Component Interactions

```mermaid
flowchart LR
    A[results/date/results.json] --> B[siteResults]
    B --> C[pages]
    B --> D[buildRankingData]
    D --> E[find island]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change: loader view | `apps/web/src/lib/load-results.test.ts` | U1, U2 |
| Public interface change: rows and view state | `apps/web/src/lib/view-state.test.ts` | U3 |
| Output change: pages | `apps/web/e2e/site.spec.ts` | U3 |
| Path move | none found | none |
| Workflow job edit | none found | none |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `apps/web/src/lib/load-results.ts` | e38e100 | U1 |
| `apps/web/src/content.config.ts` | e38e100 | U1 |
| `apps/web/src/lib/snapshots.ts` | e38e100 | U1 |
| `apps/web/src/pages/index.astro` | e5d65c2 | U1 |
| `apps/web/src/lib/ranking-data.ts` | e38e100 | U3 |
| `apps/web/src/lib/view-state.ts` | 2273b4d | U3 |
| `apps/web/src/components/FindMac.tsx` | 2273b4d | U3 |
| `docs/`, `README.md` | e38e100 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `apps/web/src/lib/`, `apps/web/src/pages/`, `apps/web/src/components/` | 1 | Every unit reads `hardware` | `apps/web/dist/` |
| U2 | U1 | `apps/web/src/lib/load-results.ts`, pages | 2 | Filters the U1 view | `apps/web/dist/` |
| U3 | U2 | `apps/web/src/lib/`, `apps/web/src/components/`, `apps/web/e2e/` | 3 | Reads the filtered rows | `apps/web/dist/` |
| U4 | U3 | `docs/`, `README.md`, `apps/web/component.yml` | 4 | Documents what U1 to U3 built | none |

U4 is the living docs unit.

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The default profile's ranked count measures "scored listings" | A class could show with fewer rows in another profile |

## Open Questions

None.
