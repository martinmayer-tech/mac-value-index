---
title: "Requirement: REQ-003 - current-snapshot"
summary: "Snapshots from 2026-12-28 and 2027-01-02 ship, and the site shows the 2027-01-02 prices."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-003 - current-snapshot

**Feature:** 0000013-fresh-data
**Source:** US-003
**Priority:** must-have

## User Story

As a reader, I see prices from this week, so that the picks are still on sale.

## Functional Requirements
- `data/listings/2026-12-28.json` and its results come from `research/2026-12-28` as the workflow wrote them.
- `pnpm backend run --date 2027-01-02` collects, scores, reports, and validates the new snapshot.
- Each guard message from the run is recorded in the verification report.

## Acceptance Criteria
- [ ] AC-1: Validation
  - Given both new snapshots
  - When `pnpm backend validate` runs
  - Then it passes
- [ ] AC-2: Latest
  - Given the built site
  - When a reader opens the home page
  - Then it shows the 2027-01-02 snapshot, and the reports page lists 2026-12-28

## Dependencies
- None
