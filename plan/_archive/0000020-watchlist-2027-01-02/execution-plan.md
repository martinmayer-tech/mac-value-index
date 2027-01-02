# Execution Plan - watchlist

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000020-watchlist
**Version:** 0.14.0
**Status:** active

## System today

The find island keeps filters, sort, and compare in the URL. It keeps nothing per reader.

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-watch-store.md](requirements/req-001-watch-store.md) | Store |
| [req-002-watch-controls.md](requirements/req-002-watch-controls.md) | Controls |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Accessibility | Watched rows | axe passes | e2e |

## API Summary

No API change.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `/find/` | Adds the watchlist | watchlist |

## Data Model Summary

No contract change.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Watchlist | web | ids | Listing ids in local storage |

## Component Interactions

```mermaid
flowchart LR
    A[local storage] --> B[parseWatchlist] --> C[FindMac]
    C --> D[toggleWatch] --> A
    C --> E[watchSummary]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New library | `apps/web/src/lib/watchlist.test.ts` (new) | U1 |
| Controls | `apps/web/e2e/site.spec.ts` | U2 |
| Path move | none found | none |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `apps/web/src/components/FindMac.tsx` | dbe3b38 | U2 |
| `docs/`, `README.md` | dbe3b38 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `apps/web/src/lib/` | 1 | U2 uses it | none |
| U2 | U1 | `apps/web/src/` | 2 | Needs U1 | none |
| U3 | U1, U2 | `docs/`, `README.md` | 3 | Documents the build | none |

U3 is the living docs unit.

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | 50 ids cover a shortlist | A reader hits the cap |

## Open Questions

None.
