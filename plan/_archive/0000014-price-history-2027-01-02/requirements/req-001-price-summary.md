---
title: "Requirement: REQ-001 - price-summary"
summary: "A pure library turns the snapshots into a price series and a summary per listing."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - price-summary

**Feature:** 0000014-price-history
**Source:** US-001, US-004
**Priority:** must-have

## User Story

As a buyer, I see each listing's change since the last snapshot, so that I spot price drops.

## Functional Requirements
- `priceSeries` returns the snapshot dates oldest first, and per listing id a price or null per date.
- `priceSummary` returns `only`, `new`, `returned`, `down`, `up`, or `same`, with the change against the previous snapshot.
- A listing is at its lowest when its price is the minimum seen and an earlier snapshot showed it higher.

## Acceptance Criteria
- [ ] AC-1: Status
  - Given a listing in both of the last two snapshots at £1,000 then £900
  - When `priceSummary` runs
  - Then it gives `down`, a change of -£100, and the previous price £1,000
- [ ] AC-2: New and returned
  - Given one listing only in the latest snapshot and one absent from the previous snapshot but seen earlier
  - When `priceSummary` runs
  - Then it gives `new` and `returned`, each with a null change
- [ ] AC-3: Lowest seen
  - Given prices £1,000, £950, £900
  - When `priceSummary` runs
  - Then it marks the listing at its lowest, and a flat £900 series is not

## Dependencies
- None
