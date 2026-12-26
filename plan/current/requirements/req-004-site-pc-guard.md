---
title: "Requirement: REQ-004 - site-pc-guard"
summary: "The site build stops with a clear message when results hold a listing without a Mac chip."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-004 - site-pc-guard

**Feature:** 0000011-pc-listing-model
**Source:** US-003
**Priority:** must-have

## User Story

As a maintainer, I get a clear build error if results hold PC rows before the site can show them, so that no page shows wrong figures.

## Functional Requirements
- `loadSnapshots` narrows each listing to one with a chip.
- A listing without a chip throws an error that names the snapshot date, the listing id, and roadmap row 0000004.

## Acceptance Criteria
- [ ] AC-1: Guard
  - Given a results file with a PC listing
  - When `loadSnapshots` reads it
  - Then it throws a message naming the date, the listing, and 0000004
- [ ] AC-2: Mac snapshots
  - Given the committed results
  - When the site builds
  - Then every page builds as before

## Dependencies
- REQ-001
