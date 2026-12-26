---
title: "ADR 0011: Ship the PC listing model before the first PC source"
summary: "A new roadmap row adds PC listings to the device model and scoring. The Laptops Direct source follows it."
status: "accepted"
component: "backend"
version: "0.1.0"
---
# ADR-0011 - Ship the PC listing model before the first PC source

**Feature:** 0000011-pc-listing-model
**Component:** backend
**Decided by:** agent
**File:** `docs/adr/0011-split-the-pc-listing-model.md`
**Date:** 2026-12-26T16:00:43Z

## Context

A listing names an Apple chip by `chipId`, and each result listing copies Mac chip fields. A PC has a separate CPU and GPU, and no memory bandwidth figure. The site reads the Mac chip fields on every row. A PC source therefore needs a listing model, a scoring rule, and a site guard first.

## Decision

- Add row 4, `0000011-pc-listing-model`. Listings gain `cpuId` and `gpuId`, which point at `data/pc-parts.json`. Scoring ranks PC listings beside Macs. The site build refuses PC rows until the class filter ships.
- Move `0000004-site-class-filter` to row 5. It renders PC rows from test fixtures and hides a class below 20 ranked listings.
- Move `0000003-pc-laptop-first-source` to row 6. It adds the Laptops Direct adapter only. The site then shows PC laptops once a snapshot holds 20.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep the source before the filter | Real data reaches the filter row | The source row would commit a snapshot that the site cannot show | A PC snapshot would break the site build |
| Keep row 5 whole | One PR | Contracts, scoring, site, and a new adapter in one review | Too large to review |
| Fake a chip per CPU and GPU pair | No schema change | Invents generation and core counts | Breaks the evidence rule |

## Affected Components

| Component | Impact |
|-----------|--------|
| backend | One more run before PC listings |

## Consequences

**Positive:**
- The adapter run only maps source data onto a tested model.

**Negative:**
- One more run before PCs appear in a snapshot.

**Risks:**
- None beyond the delay.

## Related ADRs

- 0009 - related-to
