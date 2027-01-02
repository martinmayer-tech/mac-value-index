---
title: "ADR 0017: Derive price history in the site build"
summary: "The site build links each listing id across the committed snapshots. The results contract does not change."
status: "accepted"
component: "web"
version: "0.1.0"
---
# ADR-0017 - Derive price history in the site build

**Feature:** 0000014-price-history
**Component:** web
**Decided by:** agent
**File:** `docs/adr/0017-derive-price-history-in-the-site-build.md`
**Date:** 2027-01-02T08:09:00Z

## Context

- Each `results.json` holds one snapshot. The site build already loads and validates every snapshot.
- A listing id stays the same while its seller, model, chip, memory, storage, and condition stay the same.
- Commercial trackers show the price change, the price over time, and the lowest price seen.

## Decision

- `apps/web/src/lib/price-history.ts` aligns each listing id with the snapshot dates, then summarises the latest price.
- The summary compares the latest price with the previous snapshot only. A listing missing from that snapshot reads "New" or "Back".
- A listing is at its lowest seen when its price is the minimum and an earlier snapshot showed it higher. A flat price is never a lowest.
- The results contract and the backend do not change.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Backend writes `results/history.json` | One file for every consumer | Contract change and a new file to keep in step | The site is the only reader today |
| Match by configuration across sellers | Tracks a model, not an offer | Mixes sellers and conditions, so a change can reflect a seller switch | Less precise than one offer |

## Consequences

**Positive:**
- No migration. Old snapshots gain history at once.

**Negative:**
- A renamed listing starts a new history.

## Related ADRs

- 0016 - related-to
