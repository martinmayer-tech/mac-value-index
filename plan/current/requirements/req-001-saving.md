---
title: "Requirement: REQ-001 - saving"
summary: "A pure function gives a refurbished listing its saving against the same configuration new."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - saving

**Feature:** 0000019-saving-vs-new
**Source:** US-001
**Priority:** must-have

## User Story

As a buyer, I see how much a refurbished listing saves against new.

## Functional Requirements
- `newPriceIndex` maps model, chip, RAM, and SSD to the cheapest new ranked listing.
- `savingFor` returns the reference price, its source, the saving in pounds, and the saving as a percentage.
- The source is `new-listing` for a same-snapshot twin, else `stated-original` for Apple's stated price.
- A new listing, or a listing with no reference, has no saving.

## Acceptance Criteria
- [ ] AC-1: Twin first
  - Given the fixture refurbished listing at £1,269 with a new twin at £1,499
  - When the saving computes
  - Then it returns £230, 15.3%, and source `new-listing`
- [ ] AC-2: Fallback and none
  - Given a refurbished row with no twin and an `rrpGbp`, a new row, and a row with neither
  - When the saving computes
  - Then the first uses `stated-original`, and the others return null

## Dependencies
- None
