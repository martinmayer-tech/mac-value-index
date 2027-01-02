---
title: "Requirement: REQ-002 - listing-page"
summary: "Each listing ranked in the latest snapshot has a static page."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - listing-page

**Feature:** 0000016-configuration-pages
**Source:** US-002
**Priority:** must-have

## User Story

As a buyer, I open one page with a listing's price, scores, benchmarks, and source.

## Functional Requirements
- `/listing/{id}/` exists for each row of the latest snapshot's ranking data.
- The page shows the model, hardware, memory, storage, condition, seller, price, and change.
- It shows the chart, a price table, scores under each profile, benchmarks, warranty, and the source link with its retrieved date.

## Acceptance Criteria
- [ ] AC-1: Content
  - Given the fixture listing that fell from £1,659 to £1,609
  - When the reader opens its page
  - Then it shows the price, "-£50", the chart, both prices in the table, and a row per profile
- [ ] AC-2: Count and accessibility
  - Given the fixture build
  - When the build ends
  - Then it holds one listing page per ranked row, and axe finds no violation on one

## Dependencies
- REQ-001
