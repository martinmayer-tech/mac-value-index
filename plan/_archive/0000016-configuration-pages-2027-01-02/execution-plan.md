# Execution Plan - configuration-pages

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000016-configuration-pages
**Version:** 0.10.0
**Status:** active

## System today

Listings link only to their sellers. The find island shows details in an expanding row.

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-price-chart.md](requirements/req-001-price-chart.md) | SVG price chart |
| [req-002-listing-page.md](requirements/req-002-listing-page.md) | Listing page |
| [req-003-page-links.md](requirements/req-003-page-links.md) | Links to the page |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Build | Site build time | Under 60 s | `astro build` |
| NFR-002 | Accessibility | Listing page | axe passes | e2e |

## API Summary

No API change.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `/listing/{id}/` | Static listing page | configuration-pages |

## Data Model Summary

No contract change.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| RankingRow | web | `id` | One page per row |

## Component Interactions

```mermaid
flowchart LR
    A[buildRankingData] --> B[listing page]
    C[renderPriceChart] --> B
    D[find, compare, top 10] --> B
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New library | `apps/web/src/lib/price-chart.test.ts` (new) | U1 |
| New pages | `apps/web/e2e/site.spec.ts` | U2, U3 |
| Path move | none found | none |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `apps/web/src/components/Chart.astro` | 7b9348c | U1 |
| `apps/web/src/components/FindMac.tsx` | 7b9348c | U3 |
| `apps/web/src/pages/index.astro` | 7b9348c | U3 |
| `docs/`, `README.md` | 7b9348c | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `apps/web/src/lib/` | 1 | U2 needs the chart | none |
| U2 | U1 | `apps/web/src/pages/listing/` | 2 | Needs U1 | none |
| U3 | U2 | `apps/web/src/components/`, `apps/web/src/pages/index.astro` | 3 | Links need U2 pages | none |
| U4 | U1, U2, U3 | `docs/`, `README.md` | 4 | Documents the build | none |

U4 is the living docs unit.

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The build stays under 60 s | Slower CI |

## Open Questions

None.
