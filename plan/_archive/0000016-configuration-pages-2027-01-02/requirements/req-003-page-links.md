---
title: "Requirement: REQ-003 - page-links"
summary: "The find details row, the compare panel, and the top 10 link to each listing page."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-003 - page-links

**Feature:** 0000016-configuration-pages
**Source:** US-003
**Priority:** must-have

## User Story

As a buyer, I reach the page from the find table, the compare panel, and the top 10.

## Functional Requirements
- The find details row, each compare column, and each top 10 entry link to `/listing/{id}/`.
- The link text names the listing for screen readers.

## Acceptance Criteria
- [ ] AC-1: Links
  - Given the fixture build
  - When the reader follows the link from the details row, a compare column, and the first top 10 entry
  - Then each opens that listing's page
- [ ] AC-2: Link check
  - Given the real build
  - When `check:links` runs
  - Then every internal link resolves

## Dependencies
- REQ-002
