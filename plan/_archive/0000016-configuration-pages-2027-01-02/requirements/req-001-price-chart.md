---
title: "Requirement: REQ-001 - price-chart"
summary: "A pure function renders a listing's price series as an SVG line chart."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - price-chart

**Feature:** 0000016-configuration-pages
**Source:** US-001
**Priority:** must-have

## User Story

As a buyer, I see a listing's price over time as a chart.

## Functional Requirements
- `renderPriceChart` takes the snapshot dates and a price or null per date, and returns an SVG string.
- The line breaks at snapshots without the listing. Each listed point has a marker with a title naming the date and price.
- The axis labels name the lowest and highest price and the first and last date.

## Acceptance Criteria
- [ ] AC-1: Gaps and titles
  - Given prices £1,000, £980, not listed, £900, £950
  - When the chart renders
  - Then it draws 2 line paths and 4 markers, each titled with its date and price
- [ ] AC-2: One point
  - Given one price
  - When the chart renders
  - Then it draws 1 marker and no line

## Dependencies
- None
