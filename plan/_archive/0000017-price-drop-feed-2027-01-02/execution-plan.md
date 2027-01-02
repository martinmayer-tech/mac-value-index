# Execution Plan - price-drop-feed

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000017-price-drop-feed
**Version:** 0.11.0
**Status:** active

## System today

The site shows changes in the find table and on listing pages. It sends no alert.

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-feed-entries.md](requirements/req-001-feed-entries.md) | Drop and pick entries |
| [req-002-atom-feed.md](requirements/req-002-atom-feed.md) | Atom renderer |
| [req-003-feed-files.md](requirements/req-003-feed-files.md) | Built files and links |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Validity | Atom 1.0 | Parses with required elements | Unit test |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `/feed.xml` | Atom feed | price-drop-feed |
| GET | `/price-drops.json` | JSON entries, `version: 1` | price-drop-feed |

## Data Model Summary

No contract change.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| FeedEntry | web | `id`, `kind`, `listingId` | One per drop or pick |

## Component Interactions

```mermaid
flowchart LR
    A[buildRankingData] --> B[feedEntries]
    C[previous snapshot] --> B
    B --> D[renderAtom] --> E[feed.xml]
    B --> F[price-drops.json]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New library | `apps/web/src/lib/price-feed.test.ts` (new) | U1, U2 |
| New files | `apps/web/e2e/site.spec.ts` | U3 |
| Path move | none found | none |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `apps/web/src/lib/snapshots.ts` | cf247d5 | U1 |
| `apps/web/src/pages/robots.txt.ts` | cf247d5 | U3 |
| `apps/web/src/layouts/Base.astro` | cf247d5 | U3 |
| `docs/`, `README.md` | cf247d5 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `apps/web/src/lib/` | 1 | U2 renders its entries | none |
| U2 | U1 | `apps/web/src/lib/` | 2 | Needs U1 | none |
| U3 | U2 | `apps/web/src/pages/`, `apps/web/src/layouts/` | 3 | Needs U2 | none |
| U4 | U1, U2, U3 | `docs/`, `README.md` | 4 | Documents the build | none |

U4 is the living docs unit.

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Feed readers accept an empty feed | A reader error on the first snapshot only |

## Open Questions

None.
