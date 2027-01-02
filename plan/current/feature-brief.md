---
title: "Feature Brief - configuration-pages"
summary: "A static page per ranked listing shows its price history chart, benchmarks, scores, and source."
status: "approved"
version: "0.1.0"
---
# Feature Brief - configuration-pages

**Feature ID:** 0000016-configuration-pages

## Business Goal

Commercial trackers give each product a page that a buyer can bookmark and share. The site has none.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Price chart | As a buyer, I see a listing's price over time as a chart | must-have | 1 |
| Listing page | As a buyer, I open one page with a listing's price, scores, benchmarks, and source | must-have | 1 |
| Links | As a buyer, I reach the page from the find table, the compare panel, and the top 10 | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| web | component-pack | existing | Price chart and listing pages |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| `results/` | backend | web reads only |

## Stack

No change.

## Scope Boundaries

### In Scope
- `price-chart.ts`, `listing/[id].astro`, and links to it.

### Out of Scope
- Pages for listings that left the snapshot.
- Backend and contract changes.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Build time | Under 60 s for the site build | `astro build` |
| Accessibility | axe passes on a listing page | e2e axe |

## Scenario Paths

**Happy path:**

> The buyer opens a listing page from the find table and reads its chart and scores.

**First-run path:**

> With one snapshot, the chart shows one point and no line.

**Error / sad path:**

> A bookmarked listing left the snapshot. The 404 page links to the find page.

**Cross-session continuity:**

> The URL stays the same while the listing stays listed.

## Acceptance Criteria

- [ ] The chart draws the price series with a title per point, and breaks the line where the listing was not listed.
- [ ] Each ranked listing has a page with price, change, chart, price table, scores per profile, benchmarks, and source.
- [ ] The find details row, the compare panel, and the top 10 link to the page.
