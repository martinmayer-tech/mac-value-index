---
title: "Requirement: REQ-002 - trend-page"
summary: "The Market page shows the index chart, a legend, a table, and the method note."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - trend-page

**Feature:** 0000021-market-trend
**Source:** US-002
**Priority:** must-have

## User Story

As a buyer, I read the trend as a chart and as a table.

## Functional Requirements
- `renderTrendChart` draws one line per form factor on one axis, with a point title per snapshot and a label at each line end.
- `/market/` shows the chart, a legend, a table of every figure, and a note that the median follows the mix.
- The main nav links to it as **Market**. The page holds no script.

## Acceptance Criteria
- [ ] AC-1: Chart and table
  - Given the fixture site with 2 snapshots
  - When the reader opens `/market/`
  - Then the chart holds a line per form factor, and the table holds a row per form factor and snapshot
- [ ] AC-2: Method and accessibility
  - Given the same page
  - When it loads
  - Then the note explains the index and the median, the page has no script, and axe finds no violation

## Dependencies
- REQ-001
