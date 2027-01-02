---
title: "ADR 0026: Chart a like-for-like market index"
summary: "The Market page charts a chained like-for-like price index per form factor, not the median asking price."
status: "accepted"
component: "web"
version: "0.1.0"
---
# ADR-0026 - Chart a like-for-like market index

**Feature:** 0000021-market-trend
**Component:** web
**Decided by:** agent
**File:** `docs/adr/0026-chart-a-like-for-like-market-index.md`
**Date:** 2027-01-02T17:25:23Z

## Context

- Roadmap row 14 asked for the median price per form factor across snapshots.
- From 2026-11-14 to 2027-01-02, the median ranked laptop price fell from £3,299 to £2,419.
- Over the same period, listings ranked in consecutive snapshots moved by less than 0.5%.
- New sources and cheaper models drove the median down. A median chart would show a 27% fall that no buyer saw.

## Decision

- The chart plots a like-for-like index per form factor. It reads 100 on the form factor's first snapshot.
- Each step multiplies the index by the geometric mean of price ratios for listings ranked in both snapshots.
- A step with no matched listing keeps the index.
- A table gives every figure, including the median asking price, the matched count, drops, and rises.
- The page states that the median follows the mix.
- The y range spans at least 4 index points, so noise does not look like a trend.
- The page carries a wide and a narrow chart, and CSS shows one. A scrolling region would need `tabindex`, which the lint rejects.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|--------------|
| Median asking price, as the row said | Familiar | Follows the mix, not prices | Misleads readers |
| Median price per configuration | Controls for model | Few configurations repeat in each snapshot | Too sparse |
| Arithmetic mean of matched changes | Easy to explain | Rises and falls of equal size do not cancel | The geometric mean chains without bias |

## Consequences

- The trend answers "do the same listings cost more or less now?"
- A snapshot with few matched listings gives a noisy step. The table shows the count.
