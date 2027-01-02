---
title: "Requirement: REQ-001 - watch-store"
summary: "Pure functions parse, toggle, and summarise the watchlist."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - watch-store

**Feature:** 0000020-watchlist
**Source:** US-001
**Priority:** must-have

## User Story

As a buyer, I keep a list of listings in my browser.

## Functional Requirements
- `parseWatchlist` reads stored text and returns unique 16-character hex ids, at most 50. Bad input returns an empty list.
- `toggleWatch` adds a missing id at the end and removes a present one. It refuses a 51st id.
- `watchSummary` counts watched ids in the ranking data and how many dropped in price.

## Acceptance Criteria
- [ ] AC-1: Parse and toggle
  - Given stored text with a repeat, a bad id, and 60 ids, then text that is not JSON
  - When the list parses and toggles
  - Then it keeps 50 unique good ids, returns empty for bad text, and toggles in and out
- [ ] AC-2: Summary
  - Given the fixture data and a list of 1 dropped listing, 1 steady listing, and 1 unknown id
  - When the summary computes
  - Then it reports 2 listed and 1 drop

## Dependencies
- None
