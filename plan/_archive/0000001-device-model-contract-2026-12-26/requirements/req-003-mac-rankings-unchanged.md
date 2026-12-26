---
title: "Requirement: REQ-003 - mac-rankings-unchanged"
summary: "Mac rankings stay identical after the device model change."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-003 - mac-rankings-unchanged

**Feature:** 0000001-device-model-contract
**Source:** US-002
**Priority:** must-have

## User Story

As a reader, I see the same Mac rankings after the change, so that I can trust the published results.

## Functional Requirements
- `pnpm backend score` and `pnpm backend report` regenerate `results/2026-12-06/`.
- Every ranking entry and exclusion in the new `results.json` equals the committed one.
- `report.md` and `ranking.csv` stay byte-identical.

## Acceptance Criteria
- [ ] AC-1: Rankings match
  - Given the committed `results/2026-12-06/results.json` from `origin/main`
  - When the score runs after the change
  - Then every profile's ranking entries and exclusions are equal
- [ ] AC-2: Reports match
  - Given the committed `report.md` and `ranking.csv`
  - When the report runs after the change
  - Then both files are byte-identical
- [ ] AC-3: Golden reports hold
  - Given the golden fixture snapshot
  - When `golden.test.ts` runs
  - Then `report.md` and `ranking.csv` match with no update

## Dependencies
- REQ-001, REQ-002
