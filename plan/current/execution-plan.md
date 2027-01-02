# Execution Plan - offer comparison

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000022-offer-comparison
**Version:** 0.16.0
**Status:** active

## System today

A listing page shows one offer. `saving.ts` keys configurations for the saving against new.

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-offer-grouping.md](requirements/req-001-offer-grouping.md) | Grouping |
| [req-002-offer-table.md](requirements/req-002-offer-table.md) | Table |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Accessibility | Listing page with offers | axe passes | e2e |

## API Summary

No API change.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `/listing/{id}/` | Adds the offers table | offer-comparison |

## Data Model Summary

No contract change.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| OfferIndex | web | configuration key | Ranking rows |

## Component Interactions

```mermaid
flowchart LR
    A[ranking rows] --> B[offerIndex] --> C[offersFor] --> D[listing page]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New library | `apps/web/src/lib/offers.test.ts` (new) | U1 |
| Key move | `apps/web/src/lib/saving.test.ts` | U1 |
| Listing page | `apps/web/e2e/site.spec.ts` | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `apps/web/src/pages/listing/[id].astro` | ef3dd34 | U2 |
| `docs/`, `README.md` | ef3dd34 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `apps/web/src/lib/` | 1 | U2 uses it | none |
| U2 | U1 | `apps/web/src/`, `apps/web/e2e/` | 2 | Needs U1 | none |
| U3 | U1, U2 | `docs/`, `README.md` | 3 | Documents the build | none |

U3 is the living docs unit.

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Model, chip, RAM, and SSD name a configuration | 2 different machines share a group |

## Open Questions

None.
