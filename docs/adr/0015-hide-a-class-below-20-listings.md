---
title: "ADR 0015: Hide a new device class below 20 ranked listings"
summary: "The site drops a non-Mac class with fewer than 20 listings ranked under the default profile, keeps published ranks, and says so."
status: "proposed"
component: "web"
version: "0.1.0"
---
# ADR-0015 - Hide a new device class below 20 ranked listings

**Feature:** 0000004-site-class-filter
**Component:** web
**Decided by:** agent
**File:** `docs/adr/0015-hide-a-class-below-20-listings.md`
**Date:** 2026-12-26T16:46:16Z

## Context

The north star needs 20 scored listings in a real snapshot before the site shows a new class. The backend ranks every class on one scale. The site must not compute new figures.

## Decision

- A class counts the listings it ranks under the default profile. A non-Mac class below 20 leaves every site page. Macs always show.
- Hidden rows leave listings, rankings, top 10s, frontiers, price bands, exclusions, sensitivity entries, and stability lists. Shown rows keep their published ranks, so gaps can appear.
- The home and find pages name each hidden class and its count.
- If the site hides the default winner, the home page shows the best shown listing. A fixed note replaces the conclusion.
- `report.md` and `ranking.csv` stay as the backend wrote them, with every class.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Renumber ranks among shown rows | No gaps | The site computes new ranks | Breaks the backend-only rule |
| Have the backend leave thin classes out | One place | A results file would depend on a site rule | Mixes concerns |
| Count ranked listings under any profile | More generous | A class could show with few rows on the default view | The default view is what readers see first |

## Affected Components

| Component | Impact |
|-----------|--------|
| web | Hides thin classes and notes them |

## Consequences

**Positive:**
- No thin class reaches the site pages.

**Negative:**
- Rank gaps appear while the site hides a class.

**Risks:**
- The downloadable report shows rows that the site pages hide. The note says so.

## Related ADRs

- 0011 - related-to
- 0012 - related-to
