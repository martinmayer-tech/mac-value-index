# Execution Plan - price-history

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000014-price-history
**Version:** 0.8.0
**Status:** active

## System today

The site loads every snapshot at build time but shows only the latest prices.

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-price-summary.md](requirements/req-001-price-summary.md) | Price series and summary |
| [req-002-change-column.md](requirements/req-002-change-column.md) | Change column, filter, and sort |
| [req-003-history-details.md](requirements/req-003-history-details.md) | History in the details row |
| [req-004-lowest-seen.md](requirements/req-004-lowest-seen.md) | Lowest price seen |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Find page growth, gzip | Under 20 KB | Build output |
| NFR-002 | Accessibility | Change in text, not colour alone | axe passes | e2e |

## API Summary

No API change.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | price-history |

## Data Model Summary

No contract change. The web view gains two fields.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| RankingData | web | `historyDates` | One per build |
| RankingRow | web | `priceHistory` | Aligned with `historyDates` |

## Component Interactions

```mermaid
flowchart LR
    A[results per date] --> B[priceSeries]
    B --> C[buildRankingData]
    C --> D[find island]
    B --> E[home page top 10]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New library | `apps/web/src/lib/price-history.test.ts` (new) | U1 |
| Signature change: `buildRankingData` | `apps/web/src/lib/*.test.ts` callers keep one argument | U2 |
| Output change: find table | `apps/web/e2e/site.spec.ts` | U2, U3, U4 |
| Path move | none found | none |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `apps/web/src/lib/ranking-data.ts` | df92936 | U2 |
| `apps/web/src/lib/view-state.ts` | df92936 | U2 |
| `apps/web/src/components/FindMac.tsx` | df92936 | U2 |
| `apps/web/src/pages/index.astro` | df92936 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `apps/web/src/lib/price-history*` | 1 | Every later unit needs its types | none |
| U2 | U1 | `apps/web/src/lib/`, `apps/web/src/components/` | 2 | Needs U1 types | `FindMac.tsx` |
| U3 | U2 | `apps/web/src/components/FindMac.tsx` | 3 | Same file as U2 | `FindMac.tsx` |
| U4 | U3 | `apps/web/src/pages/index.astro`, `FindMac.tsx` | 4 | Same file as U3 | `FindMac.tsx` |
| U5 | U1, U2, U3, U4 | `docs/`, `README.md` | 5 | Documents the build | none |

U5 is the living docs unit.

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Listing ids stay stable | A relisted offer shows as new |

## Open Questions

None.
