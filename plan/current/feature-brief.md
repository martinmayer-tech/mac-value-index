---
title: "Feature Brief - fresh-data"
summary: "Ships real snapshots from 2026-12-28 and 2027-01-02, shows data age on every page, and makes the research failure actionable."
status: "approved"
version: "0.1.0"
---
# Feature Brief - fresh-data

**Feature ID:** 0000013-fresh-data

## Business Goal

Commercial price trackers show current prices. The site shows prices from 2026-12-06, because the weekly run cannot open its pull request. Readers need current data and a clear data age.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Actionable research failure | As the maintainer, I see which setting blocks the weekly pull request, so that I fix it in one step | must-have | 1 |
| Data age on every page | As a reader, I see when prices were collected on every page, so that I judge how current they are | must-have | 1 |
| Current snapshot | As a reader, I see prices from this week, so that the picks are still on sale | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| web | component-pack | existing | Data age in the footer and on the home page |
| backend | component-pack | existing | Collects the new snapshot |
| research workflow | ci | existing | Names the blocking setting |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| `data/listings/`, `results/` | backend | web reads only |

## Stack

No change.

## Scope Boundaries

### In Scope
- The research workflow error and summary.
- Footer and home page data age.
- Snapshots 2026-12-28 and 2027-01-02.

### Out of Scope
- Changing repository settings. Only an admin can.
- Price history (row 0000014).

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Provenance | Every new listing has a source URL and date | `validate` |
| Determinism | Re-scoring the latest snapshot changes nothing | CI determinism step |

## Scenario Paths

**Happy path:**

> The reader opens the site and sees this week's prices and their date.

**First-run path:**

> A site built from one snapshot shows its date in the footer.

**Error / sad path:**

> The weekly run cannot open its pull request. The error and tracking issue name the setting and link the branch.

**Cross-session continuity:**

> Older snapshots stay on the reports page.

## Acceptance Criteria

- [ ] The workflow error and job summary name the setting and link the compare page when `gh pr create` fails.
- [ ] Every page footer shows the collection date.
- [ ] The home page warns after 8 days.
- [ ] The latest snapshot is 2027-01-02, and 2026-12-28 is on the reports page.
