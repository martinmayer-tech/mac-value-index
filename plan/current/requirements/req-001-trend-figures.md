---
title: "Requirement: REQ-001 - trend-figures"
summary: "A pure function computes a like-for-like index and context figures per form factor."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - trend-figures

**Feature:** 0000021-market-trend
**Source:** US-001
**Priority:** must-have

## User Story

As a buyer, I see whether like-for-like prices are rising or falling.

## Functional Requirements
- `marketTrend(snapshots)` takes snapshots oldest first, each with a date, listings, and ranked ids.
- Per form factor and snapshot, it returns the listed count, the median price, the matched count, drops, rises, and the index.
- The index starts at 100 on a form factor's first snapshot. Each step multiplies it by the geometric mean of matched price ratios.
- A step with no matched listing keeps the index.

## Acceptance Criteria
- [ ] AC-1: Chained index
  - Given 3 snapshots where 2 matched laptops fall 10% and 0%, then 1 rises 5%
  - When the trend computes
  - Then the laptop index reads 100, 94.87, and 99.61 to 2 places, with 1 drop and 1 rise counted
- [ ] AC-2: Gaps and medians
  - Given a form factor absent from the first snapshot, and a step with no match
  - When the trend computes
  - Then its index starts at 100 where it appears, holds at no match, and the median uses every ranked listing

## Dependencies
- None
