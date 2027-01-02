---
title: "Feature Brief - watchlist"
summary: "The find island keeps a watchlist in local storage, with a filter and the watched price drops."
status: "approved"
version: "0.1.0"
---
# Feature Brief - watchlist

**Feature ID:** 0000020-watchlist

## Business Goal

Commercial trackers let a buyer watch listings. The site has no watchlist.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Watch state | As a buyer, I keep a list of listings in my browser | must-have | 1 |
| Watch controls | As a buyer, I watch a row, filter to watched rows, and see watched drops | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| web | component-pack | existing | Watchlist state and controls |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Browser local storage `mvi-watchlist-v1` | web | none |

## Stack

No change.

## Scope Boundaries

### In Scope
- `watchlist.ts` and the island controls.

### Out of Scope
- Sync across devices, and alerts. Both need a server.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Accessibility | axe passes with watched rows | e2e axe |

## Scenario Paths

**Happy path:**

> The buyer watches 2 rows, returns next week, and sees "2 watched, 1 price drop".

**First-run path:**

> With no stored list, no status line shows.

**Error / sad path:**

> Storage throws. The list lasts for the visit, and a note says it will not be kept.

**Cross-session continuity:**

> The list survives a reload and a new snapshot.

## Acceptance Criteria

- [ ] The store parses, cleans, caps, and toggles ids, and survives bad input.
- [ ] Watch toggles persist across a reload, the filter narrows the table, and the status counts drops.
