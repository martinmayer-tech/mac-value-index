---
title: "Requirement: REQ-002 - data-age"
summary: "Every page states the collection date, and the home page warns after 8 days."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - data-age

**Feature:** 0000013-fresh-data
**Source:** US-002
**Priority:** must-have

## User Story

As a reader, I see the collection date on every page, so that I judge how current the prices are.

## Functional Requirements
- The footer of every page with a snapshot date states "Prices and stock as collected on {date}".
- The home page stale notice shows when the snapshot is over 8 days old at build time.

## Acceptance Criteria
- [ ] AC-1: Footer date
  - Given any built page with a snapshot
  - When a reader opens it
  - Then the footer shows the latest collection date
- [ ] AC-2: Stale threshold
  - Given a snapshot 9 days old at build time
  - When the home page builds
  - Then it shows the stale notice

## Dependencies
- None
