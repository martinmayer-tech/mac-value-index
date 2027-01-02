---
title: "Requirement: REQ-002 - change-column"
summary: "The find table shows the change, filters to drops, and sorts by change."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - change-column

**Feature:** 0000014-price-history
**Source:** US-001, US-002
**Priority:** must-have

## User Story

As a buyer, I filter to price drops and sort by the largest drop.

## Functional Requirements
- A Change column follows Price. It reads "-£100", "+£50", "New", "Back", or "No change", in text, not colour alone.
- The sort key `change` puts the largest drop first. Rows with no change sort last.
- The **Price drops only** checkbox keeps `down` rows. The URL key `drop=1` keeps it.

## Acceptance Criteria
- [ ] AC-1: Column
  - Given the 2-snapshot fixture
  - When the find page loads
  - Then each row shows its change, and 10 ranked rows show a drop
- [ ] AC-2: Filter and sort
  - Given `?drop=1&sort=change`
  - When the page loads
  - Then it shows 10 rows, the largest drop first, and the state round-trips
- [ ] AC-3: One snapshot
  - Given a single snapshot
  - When the page loads
  - Then it has no Change column and no drops checkbox

## Dependencies
- REQ-001
