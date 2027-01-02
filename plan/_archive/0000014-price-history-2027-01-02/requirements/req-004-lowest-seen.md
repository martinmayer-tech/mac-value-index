---
title: "Requirement: REQ-004 - lowest-seen"
summary: "The find table and the home page top 10 mark a listing at its lowest price seen."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-004 - lowest-seen

**Feature:** 0000014-price-history
**Source:** US-004
**Priority:** must-have

## User Story

As a buyer, I see when a listing is at its lowest price seen.

## Functional Requirements
- The find table Notes cell shows a "Lowest seen" flag.
- The home page top 10 states "Down £N since {date}" for a drop and "Lowest price seen" when it applies.

## Acceptance Criteria
- [ ] AC-1: Find flag
  - Given a fixture listing that dropped to its lowest
  - When the find page loads
  - Then its row shows "Lowest seen"
- [ ] AC-2: Home page
  - Given the same listing in the top 10
  - When the home page builds
  - Then its entry states the drop and "Lowest price seen"

## Dependencies
- REQ-001
