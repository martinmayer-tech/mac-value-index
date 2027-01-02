---
title: "ADR 0023: Show the saving against new"
summary: "A refurbished listing shows its saving against the same configuration new in the same snapshot, else against the seller's stated original price."
status: "accepted"
component: "web"
version: "0.1.0"
---
# ADR-0023 - Show the saving against new

**Feature:** 0000019-saving-vs-new
**Component:** web
**Decided by:** agent
**File:** `docs/adr/0023-show-the-saving-against-new.md`
**Date:** 2027-01-02T15:58:11Z

## Context

- Refurbished sellers and trackers show each price against new.
- 16 of 138 ranked refurbished listings on 2027-01-02 have a new twin in the same snapshot.
- Apple's refurbished store states an original price for 12 listings. It matches the new twin in all 5 cases with both.

## Decision

- The reference is the cheapest new ranked listing with the same model, chip, RAM, and SSD in the same snapshot.
- Without a twin, the reference is the seller's stated original price (`rrpGbp`).
- The label names its reference, for example "against the cheapest new listing at £1,499 in this snapshot".
- A listing above its reference reads "more than new".
- The details row, the listing page, and the compare panel show it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|--------------|
| Use a new price from an older snapshot | More coverage | The price may be stale, and Apple drops old configurations | Stale references mislead |
| Estimate a new price from similar configurations | Full coverage | An estimate, not an observed price | The north star bans estimated figures |
| Twin key by model and RAM only | More matches | Merges different chips and storage | Wrong savings |

## Consequences

- 20 of 138 ranked refurbished listings show a saving today.
- Coverage grows when Apple sells more configurations new.
