---
title: "Requirement: REQ-003 - class-os-filter"
summary: "The find island filters by device class and OS and keeps both in the URL. PCs score under custom weights."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-003 - class-os-filter

**Feature:** 0000004-site-class-filter
**Source:** US-003
**Priority:** must-have

## User Story

As a reader, I filter the rankings by device class and OS, so that I compare only what I would buy.

## Functional Requirements
- Rows carry `deviceClass` and `os`.
- `ViewState` gains `deviceClass` and `os`, as URL keys `class` and `os`. Unknown values read as no filter.
- The island offers each select only when the rows hold more than one value.
- Custom scoring passes a null bandwidth for a PC row (ADR-0012).

## Acceptance Criteria
- [ ] AC-1: Filter
  - Given a mixed fixture
  - When the reader picks `laptop-pc` or `windows`
  - Then only matching rows show, with their published ranks
- [ ] AC-2: URL
  - Given a view with both filters
  - When it encodes and decodes
  - Then both filters come back
- [ ] AC-3: Custom weights
  - Given a mixed fixture
  - When custom weights equal each profile's weights
  - Then every rank matches the published rank
- [ ] AC-4: Mac-only
  - Given a Mac-only snapshot
  - When the find page renders
  - Then it shows no class or OS select

## Dependencies
- REQ-001
