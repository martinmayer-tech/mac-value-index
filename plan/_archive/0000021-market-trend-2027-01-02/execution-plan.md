# Execution Plan - market trend

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000021-market-trend
**Version:** 0.15.0
**Status:** active

## System today

Listing pages chart one listing's price. No page shows the market as a whole.

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-trend-figures.md](requirements/req-001-trend-figures.md) | Figures |
| [req-002-trend-page.md](requirements/req-002-trend-page.md) | Page |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Client script | None on `/market/` | No script tag | e2e |
| NFR-002 | Accessibility | Market page | axe passes | e2e |

## API Summary

No API change.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `/market/` | New page | market-trend |

## Data Model Summary

No contract change.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| TrendPoint | web | formFactor, date, index | From ranked listings |

## Component Interactions

```mermaid
flowchart LR
    A[snapshots] --> B[marketTrend] --> C[renderTrendChart] --> D[market.astro]
    B --> D
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New library | `apps/web/src/lib/market-trend.test.ts` (new) | U1 |
| New page | `apps/web/e2e/site.spec.ts` | U2 |
| Nav link | none found | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `apps/web/src/layouts/Base.astro` | 5f8da20 | U2 |
| `docs/`, `README.md` | 5f8da20 | U3 |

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
| A-001 | Listing ids name the same offer across snapshots | The index compares different offers |

## Open Questions

None.
