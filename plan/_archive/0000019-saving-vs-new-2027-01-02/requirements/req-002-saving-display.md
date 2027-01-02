---
title: "Requirement: REQ-002 - saving-display"
summary: "The details row, the compare panel, and the listing page show the saving."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - saving-display

**Feature:** 0000019-saving-vs-new
**Source:** US-002
**Priority:** must-have

## User Story

As a buyer, I see the saving in the details row, the compare panel, and the listing page.

## Functional Requirements
- The details row and the listing page read "£230 less than new (15%)" with the reference named.
- A listing above its reference reads "£X more than new".
- The compare panel adds an "Against new" row when any column has a saving. It marks the largest saving "Best".

## Acceptance Criteria
- [ ] AC-1: Details row and listing page
  - Given the fixture twin listing
  - When the reader expands its row and opens its page
  - Then both read "£230 less than new (15%)" and name the new Apple UK listing
- [ ] AC-2: Compare
  - Given the twin listing and a new listing in the compare panel
  - When the panel renders
  - Then its "Against new" row shows the saving and a dash for the new listing

## Dependencies
- REQ-001
