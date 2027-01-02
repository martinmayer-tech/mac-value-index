---
title: "Feature Brief - compare-listings"
summary: "The find island compares up to four listings side by side, and the URL keeps the set."
status: "approved"
version: "0.1.0"
---
# Feature Brief - compare-listings

**Feature ID:** 0000015-compare-listings

## Business Goal

Commercial tools let a buyer set a few options side by side. The site shows one expanded row at a time.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Pick listings | As a buyer, I tick up to four listings to compare | must-have | 1 |
| Side-by-side table | As a buyer, I see price, hardware, and scores in columns, with the best in each row marked | must-have | 1 |
| Shareable set | As a buyer, I share a link that opens the same comparison | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| web | component-pack | existing | Compare state, rows, and panel |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| `results/` | backend | web reads only |

## Stack

No change.

## Scope Boundaries

### In Scope
- `compare.ts`, the view state, and the find island.

### Out of Scope
- Backend and contract changes.
- Comparing across snapshots.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Accessibility | axe passes with the panel open | e2e axe |
| Performance | Lighthouse performance 0.9 or above on `/find/` | `ci:local` |

## Scenario Paths

**Happy path:**

> The buyer ticks three listings and reads the panel, which marks the best price and value.

**First-run path:**

> With nothing ticked, the page shows no panel.

**Error / sad path:**

> A shared link names a listing that has left the snapshot. The panel shows the rest.

**Cross-session continuity:**

> The URL keeps the set.

## Acceptance Criteria

- [ ] A reader ticks up to 4 listings, and the site then disables the other boxes.
- [ ] The panel shows one column per listing and marks the best in each numeric row.
- [ ] `cmp` round-trips, drops unknown ids, and keeps at most 4.
