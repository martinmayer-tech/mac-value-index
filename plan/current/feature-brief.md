---
title: "Feature Brief - saving-vs-new"
summary: "Each refurbished listing shows its saving against the same configuration new, where a reference exists."
status: "approved"
version: "0.1.0"
---
# Feature Brief - saving-vs-new

**Feature ID:** 0000019-saving-vs-new

## Business Goal

Refurbished sellers and trackers show the saving against new. The site shows none.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Saving | As a buyer, I see how much a refurbished listing saves against new | must-have | 1 |
| Display | As a buyer, I see the saving in the details row, the compare panel, and the listing page | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| web | component-pack | existing | Saving and its display |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| `results/` | backend | web reads only |

## Stack

No change.

## Scope Boundaries

### In Scope
- `saving.ts` and its display.

### Out of Scope
- References from other snapshots or other sellers' stated prices.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Page weight | `/find/` grows under 2 KB gzip | `gzip -9` size |

## Scenario Paths

**Happy path:**

> The buyer expands a refurbished row and reads "£424 less than new (24%)".

**First-run path:**

> A snapshot with no new listings uses Apple's stated prices only.

**Error / sad path:**

> A listing with no reference shows no saving line.

**Cross-session continuity:**

> Not applicable.

## Acceptance Criteria

- [ ] The saving uses the same-snapshot new twin first, then Apple's stated price, and names its reference.
- [ ] The details row, the compare panel, and the listing page show it.
