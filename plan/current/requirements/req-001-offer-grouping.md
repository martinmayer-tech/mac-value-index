---
title: "Requirement: REQ-001 - offer-grouping"
summary: "Pure functions group ranked offers by configuration and sort each group."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - offer-grouping

**Feature:** 0000022-offer-comparison
**Source:** US-001
**Priority:** must-have

## User Story

As a buyer, I see every offer for the configuration I am viewing.

## Functional Requirements
- `configurationKey(row)` joins model, chip, RAM, and SSD. `saving.ts` uses the same export.
- `offerIndex(rows)` maps each key to its offers, sorted by price, then seller, then id.
- `offersFor(row, index)` returns the row's group, or an empty list when the group holds only the row.

## Acceptance Criteria
- [ ] AC-1: Group and sort
  - Given 4 rows where 3 share a configuration and 2 of those share a price
  - When the index builds
  - Then the group holds 3 rows, cheapest first, with the tie sorted by seller
- [ ] AC-2: Single offers
  - Given the fourth row alone in its configuration
  - When its offers compute
  - Then the list is empty

## Dependencies
- None
