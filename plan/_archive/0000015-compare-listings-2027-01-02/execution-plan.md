# Execution Plan - compare-listings

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000015-compare-listings
**Version:** 0.9.0
**Status:** active

## System today

The find island ranks, filters, and expands rows one at a time.

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-compare-state.md](requirements/req-001-compare-state.md) | Compare set and URL key |
| [req-002-compare-table.md](requirements/req-002-compare-table.md) | Compare rows and best cells |
| [req-003-compare-panel.md](requirements/req-003-compare-panel.md) | Checkbox and panel |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Accessibility | Panel open | axe passes | e2e |
| NFR-002 | Performance | `/find/` Lighthouse | 0.9 or above | `ci:local` |

## API Summary

No API change.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | compare-listings |

## Data Model Summary

No contract change. The view state gains one field.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| ViewState | web | `compare` | Listing ids in RankingData |

## Component Interactions

```mermaid
flowchart LR
    A[URL cmp] --> B[ViewState.compare]
    B --> C[compareTable]
    C --> D[compare panel]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New library | `apps/web/src/lib/compare.test.ts` (new) | U1, U2 |
| ViewState field | `apps/web/src/lib/view-state.test.ts` defaults | U1 |
| Output change: find table | `apps/web/e2e/site.spec.ts` | U3 |
| Path move | none found | none |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `apps/web/src/lib/view-state.ts` | 567f65c | U1 |
| `apps/web/src/components/FindMac.tsx` | 567f65c | U3 |
| `docs/`, `README.md` | 567f65c | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `apps/web/src/lib/` | 1 | Later units need its state | none |
| U2 | U1 | `apps/web/src/lib/compare.ts` | 2 | Same file as U1 | none |
| U3 | U2 | `apps/web/src/components/`, `apps/web/e2e/` | 3 | Needs U2 rows | none |
| U4 | U1, U2, U3 | `docs/`, `README.md` | 4 | Documents the build | none |

U4 is the living docs unit.

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Four columns fit at 1024 px | The panel scrolls sideways |

## Open Questions

None.
