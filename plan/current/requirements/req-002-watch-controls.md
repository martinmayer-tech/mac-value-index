---
title: "Requirement: REQ-002 - watch-controls"
summary: "The island adds a Watch toggle per row, a Watched only filter, and a status line."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - watch-controls

**Feature:** 0000020-watchlist
**Source:** US-002
**Priority:** must-have

## User Story

As a buyer, I watch a row, filter to watched rows, and see watched drops.

## Functional Requirements
- Each row's Details cell holds a **Watch** toggle button with `aria-pressed`, named by rank and model.
- The list saves to local storage on each change and loads after hydration.
- A "Watched only" checkbox shows when the list is not empty. It narrows the table and stays out of the URL.
- A status line reads "2 watched listings, 1 with a price drop".

## Acceptance Criteria
- [ ] AC-1: Persist and filter
  - Given the fixture find page
  - When the reader watches 2 rows, reloads, and ticks Watched only
  - Then both toggles stay pressed, the table shows 2 rows, and the URL holds no watch key
- [ ] AC-2: Status and accessibility
  - Given a watched drop listing and a watched steady listing
  - When the page loads
  - Then the status reads "2 watched listings, 1 with a price drop", and axe finds no violation

## Dependencies
- REQ-001
