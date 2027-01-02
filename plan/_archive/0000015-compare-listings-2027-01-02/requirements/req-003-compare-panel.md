---
title: "Requirement: REQ-003 - compare-panel"
summary: "Each row has a Compare checkbox, and a panel above the table shows the comparison."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-003 - compare-panel

**Feature:** 0000015-compare-listings
**Source:** US-001, US-002
**Priority:** must-have

## User Story

As a buyer, I tick up to four listings to compare.

## Functional Requirements
- Each row has a **Compare** checkbox. The island disables an unticked box once the set holds 4.
- With 1 or more ticked, a panel above the table shows the comparison. Best cells read "Best" in text.
- Each column has a **Remove** button, and the panel has **Clear comparison**.

## Acceptance Criteria
- [ ] AC-1: Tick and limit
  - Given the find page
  - When the reader ticks 4 rows
  - Then the panel shows 4 columns, the URL holds `cmp`, and the island disables the other boxes
- [ ] AC-2: Shared link
  - Given `?cmp=` with 2 fixture ids
  - When the page loads
  - Then the panel shows those 2 columns, and axe finds no violation
- [ ] AC-3: Remove and clear
  - Given an open panel
  - When the reader removes one column, then clears
  - Then the panel shrinks, then closes, and `cmp` leaves the URL

## Dependencies
- REQ-001, REQ-002
