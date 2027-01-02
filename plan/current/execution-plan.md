# Execution Plan - saving-vs-new

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000019-saving-vs-new
**Version:** 0.13.0
**Status:** active

## System today

Listings show price, change, and condition. No saving against new.

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-saving.md](requirements/req-001-saving.md) | Saving |
| [req-002-saving-display.md](requirements/req-002-saving-display.md) | Display |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Weight | `/find/` growth | Under 2 KB gzip | `gzip -9` |

## API Summary

No API change.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `/listing/{id}/` | Adds the saving | saving-vs-new |

## Data Model Summary

No contract change.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| RankingRow | web | `rrpGbp` | Fallback reference |

## Component Interactions

```mermaid
flowchart LR
    A[RankingData rows] --> B[newPriceIndex] --> C[savingFor]
    C --> D[details row]
    C --> E[compare panel]
    C --> F[listing page]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New library | `apps/web/src/lib/saving.test.ts` (new) | U1 |
| Compare row | `apps/web/src/lib/compare.test.ts` | U2 |
| Display | `apps/web/e2e/site.spec.ts` | U2 |
| Path move | none found | none |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `apps/web/src/lib/ranking-data.ts` | 10a3e0b | U1 |
| `apps/web/src/components/FindMac.tsx` | 10a3e0b | U2 |
| `docs/`, `README.md` | 10a3e0b | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `apps/web/src/lib/` | 1 | U2 displays its output | none |
| U2 | U1 | `apps/web/src/` | 2 | Needs U1 | none |
| U3 | U1, U2 | `docs/`, `README.md` | 3 | Documents the build | none |

U3 is the living docs unit.

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Apple's stated original price equals its new price | A wrong saving for up to 4 listings |

## Open Questions

None.
