---
title: "Requirement: REQ-001 - compare-state"
summary: "The view state holds up to four compared listing ids, and the URL key cmp keeps them."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - compare-state

**Feature:** 0000015-compare-listings
**Source:** US-001, US-003
**Priority:** must-have

## User Story

As a buyer, I share a link that opens the same comparison.

## Functional Requirements
- `ViewState.compare` holds listing ids in the order the reader ticked them.
- `toggleCompare` adds an id when the set holds fewer than 4, and removes it when present.
- `cmp` holds the ids, comma-separated. The decoder drops unknown and repeated ids and keeps the first 4.

## Acceptance Criteria
- [ ] AC-1: Limit
  - Given 4 ids in the set
  - When `toggleCompare` adds a fifth
  - Then the set stays the same
- [ ] AC-2: URL
  - Given `cmp` with 2 known ids, 1 unknown id, and 1 repeat
  - When the state decodes and encodes
  - Then it holds the 2 known ids, and the URL reads `cmp=a,b`

## Dependencies
- None
