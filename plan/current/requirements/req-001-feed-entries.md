---
title: "Requirement: REQ-001 - feed-entries"
summary: "A pure function lists price drops and new top 10 picks per profile."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - feed-entries

**Feature:** 0000017-price-drop-feed
**Source:** US-001
**Priority:** must-have

## User Story

As a reader, I get each price drop and each new top 10 pick as one entry.

## Functional Requirements
- `feedEntries` takes the ranking data and the previous snapshot's results.
- Drops are the rows whose price fell since the previous snapshot, largest fall first.
- Picks are, per profile, the rows in the top 10 now that were not in that profile's previous top 10.
- Each entry has a stable id built from its kind, profile, listing id, and snapshot date.

## Acceptance Criteria
- [ ] AC-1: Drops
  - Given the 2-snapshot fixture
  - When the entries build
  - Then they hold 10 drops, largest first, and the first drop's id names its listing and date
- [ ] AC-2: Picks and first run
  - Given the fixture, and then one snapshot alone
  - When the entries build
  - Then each pick sits in its profile's top 10 now and not before, and one snapshot gives no entries

## Dependencies
- None
