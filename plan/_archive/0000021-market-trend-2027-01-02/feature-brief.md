---
title: "Feature Brief - market trend"
summary: "A build-time page charts a like-for-like price index per form factor across snapshots."
status: "approved"
version: "0.1.0"
---
# Feature Brief - market trend

**Feature ID:** 0000021-market-trend

## Business Goal

Commercial trackers show whether prices are rising or falling. The site shows only single-listing history.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Trend figures | As a buyer, I see whether like-for-like prices are rising or falling | must-have | 1 |
| Trend page | As a buyer, I read the trend as a chart and as a table | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| web | component-pack | existing | Trend figures, chart, and page |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| `results/` | backend | web reads |

## Stack

No change.

## Scope Boundaries

### In Scope
- `market-trend.ts`, `trend-chart.ts`, and `/market/`.

### Out of Scope
- Forecasts. Per-model trends.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Client script | None on `/market/` | Built HTML holds no script |
| Accessibility | axe passes | e2e axe |

## Scenario Paths

**Happy path:**

> The buyer opens Market and sees laptop and desktop lines near 100, with the table below.

**First-run path:**

> With one snapshot, the page says a trend needs 2 snapshots.

**Error / sad path:**

> A form factor with no matched listings in a step keeps its index, and the table shows 0 matched.

**Cross-session continuity:**

> Each new snapshot adds a point.

## Acceptance Criteria

- [ ] Trend figures chain the geometric mean of matched ratios, and keep the index when none match.
- [ ] `/market/` shows the chart, a legend, a table, and the method note, with no client script.
