---
title: "ADR 0018: Compare up to four listings"
summary: "The find island compares at most four listings, marks the best cell per row, and keeps the set in the URL key cmp."
status: "accepted"
component: "web"
version: "0.1.0"
---
# ADR-0018 - Compare up to four listings

**Feature:** 0000015-compare-listings
**Component:** web
**Decided by:** agent
**File:** `docs/adr/0018-compare-up-to-four-listings.md`
**Date:** 2027-01-02T13:37:36Z

## Context

- Commercial tools set a few products side by side, one row per attribute.
- The find island already holds every figure the comparison needs.

## Decision

- The island compares at most 4 listings. Four columns fit a laptop screen.
- The URL key `cmp` keeps the set. The decoder drops unknown and repeated ids.
- Each numeric row marks its best cell with the word "Best", not colour alone. Ties mark every tied cell.
- Scores follow the current weighting, as the table does.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| No limit | Any set | Columns overflow and lose meaning | Readers compare a shortlist |
| A separate compare page | Cleaner page | Needs the island data twice | The island already holds it |

## Consequences

**Positive:**
- A shortlist is one link.

**Negative:**
- On a phone, the panel scrolls sideways.

## Related ADRs

- 0017 - related-to
