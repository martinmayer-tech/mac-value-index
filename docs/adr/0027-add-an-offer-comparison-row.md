---
title: "ADR 0027: Add an offer comparison row"
summary: "A row lists every offer for a configuration on its listing pages, cheapest first, before the parked PC source rows."
status: "accepted"
component: "web"
version: "0.1.0"
---
# ADR-0027 - Add an offer comparison row

**Feature:** roadmap
**Component:** web
**Decided by:** human (direction), agent (row and order)
**File:** `docs/adr/0027-add-an-offer-comparison-row.md`
**Date:** 2027-01-02T17:37:36Z

## Context

- The human asked for a feature set as strong as commercial tools (ADR-0016).
- Rows 0000019 to 0000021 shipped. Every remaining row needs a vetted PC source, and none is open (ADR-0016).
- Comparison sites list every offer for a product, cheapest first. A listing page here shows one offer.
- In the 2027-01-02 snapshot, 30 of 200 ranked configurations have 2 or more offers, 70 offers in all.

## Decision

- Add row 0000022-offer-comparison before the PC source rows. Each listing page lists every ranked offer for the same configuration, cheapest first, with seller, condition, warranty, and price.
- Update row 14's text to the like-for-like index that shipped (ADR-0026).

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|--------------|
| Stop and wait for a PC source | No new scope | The loop idles while the directive stands | The directive asks for commercial parity |
| A separate page per configuration | One URL per product | Duplicates the listing pages | The listing page already names the configuration |
| Group rows in the find table | Fewer rows | Breaks rank order, and adds island weight | Page weight limits the island (ADR-0024) |

## Consequences

- A reader on any offer sees the cheaper ones for the same configuration.
