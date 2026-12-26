---
title: "Feature Brief - site-class-filter"
summary: "Shows PC rows on the site once a class has 20 ranked listings, and adds device class and OS filters."
status: "approved"
version: "0.1.0"
---
# Feature Brief - site-class-filter

**Feature ID:** 0000004-site-class-filter

## Business Goal

The north star needs the site to compare device classes side by side. The site now refuses any PC row. This feature renders PC rows through one neutral hardware view. It shows a new class only once 20 of its listings rank, and it lets the reader filter by device class and OS.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Neutral rows | As a reader, I see a PC's CPU and GPU where a Mac shows its chip, so that I read both classes the same way | must-have | 1 |
| Class threshold | As a reader, I see a class only once it has 20 ranked listings, so that thin data does not mislead me | must-have | 1 |
| Class and OS filter | As a reader, I filter the rankings by device class and OS, so that I compare only what I would buy | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| web | component-pack | existing | Neutral hardware view, class threshold, class and OS filters |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| `results/` | backend | web reads only |

## Stack

No change. No new dependency.

## Scope Boundaries

### In Scope
- A neutral hardware view on every site listing.
- The 20-listing threshold per new class, with a note for each hidden class.
- Device class and OS selects in the find island, kept in the URL.
- PC rows under custom weights, with the GPU-only share.

### Out of Scope
- PC sources (row 6). Site name and copy changes (row 10).
- Changes to `report.md` and `ranking.csv`, which the backend writes.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Compatibility | Mac-only snapshots render as before | e2e suite on the fixtures |
| Accessibility | New selects pass axe | Site checks |
| Agreement | Custom weights reproduce every published rank, PCs included | Unit test on a mixed fixture |

## Scenario Paths

**Happy path:**

> A snapshot with 20 or more ranked PC laptops shows them beside Macs, and the reader filters by class and OS.

**First-run path:**

> A Mac-only snapshot renders as before, with no class or OS select.

**Error / sad path:**

> A class with fewer than 20 ranked listings stays off the site pages, and a note says why.

**Cross-session continuity:**

> A shared URL with a class or OS filter restores the view. Older snapshots still build.

## Acceptance Criteria

- [ ] A mixed snapshot with 20 ranked PC laptops builds, and PC rows show their CPU and GPU.
- [ ] A class with 19 ranked listings stays off every site page, and a note names it and its count.
- [ ] The find island filters by device class and OS, and the URL keeps both.
- [ ] Custom weights equal to a profile reproduce its ranks on a mixed snapshot.
- [ ] The committed Mac snapshots build and pass the e2e suite.
