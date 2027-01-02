---
title: "Feature Brief - price-history"
summary: "Shows each listing's price change since the last snapshot, its price in every snapshot, and when it is at its lowest price seen."
status: "approved"
version: "0.1.0"
---
# Feature Brief - price-history

**Feature ID:** 0000014-price-history

## Business Goal

Commercial trackers show whether a price is good now compared with its past. The site shows today's price only.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Price change column | As a buyer, I see each listing's change since the last snapshot, so that I spot price drops | must-have | 1 |
| Drops filter and sort | As a buyer, I filter to price drops and sort by the largest drop | must-have | 1 |
| History in details | As a buyer, I see a listing's price in every snapshot, so that I judge whether to wait | must-have | 1 |
| Lowest price seen | As a buyer, I see when a listing is at its lowest price seen | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| web | component-pack | existing | Derives and shows price history |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| `results/` | backend | web reads only |

## Stack

No change.

## Scope Boundaries

### In Scope
- `price-history.ts`, the find table, its details row, and the home page top 10.

### Out of Scope
- Backend and contract changes.
- Charts. Row 0000016 adds a page per configuration.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Page weight | The find page grows by under 20 KB with gzip | Build output size |
| Accessibility | axe passes, and a change never relies on colour alone | e2e axe |

## Scenario Paths

**Happy path:**

> The buyer sorts by change and sees the largest drops first, each with its old price.

**First-run path:**

> With one snapshot, the site shows no change column.

**Error / sad path:**

> A listing missing from the previous snapshot shows "New" or "Back", not a change.

**Cross-session continuity:**

> The URL keeps the drops filter and the sort.

## Acceptance Criteria

- [ ] The find table shows the change since the previous snapshot for each listing.
- [ ] The drops filter and change sort work and round-trip through the URL.
- [ ] The details row lists the listing's price in every snapshot.
- [ ] The find table and home page top 10 mark a listing at its lowest price seen.
