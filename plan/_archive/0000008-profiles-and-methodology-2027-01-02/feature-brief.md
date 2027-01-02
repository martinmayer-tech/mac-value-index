---
title: "Feature Brief - profiles-and-methodology"
summary: "A homelab profile ships, and the methodology page explains cross-platform comparison."
status: "approved"
version: "0.1.0"
---
# Feature Brief - profiles-and-methodology

**Feature ID:** 0000008-profiles-and-methodology

## Business Goal

The north star adds profiles per use case and explains how PCs compare with Macs. The site has neither.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Homelab profile | As a homelab buyer, I rank listings for an always-on container and VM host | must-have | 1 |
| Cross-platform methodology | As a reader, I learn how the index compares a PC with a Mac | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| backend | component-pack | existing | Scores the new profile into `results/` |
| web | component-pack | existing | Methodology page and copy |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| `profiles/`, `results/` | backend | web reads only |

## Stack

No change.

## Scope Boundaries

### In Scope
- `profiles/homelab.yaml`, the re-scored latest results, and the methodology section.

### Out of Scope
- The discrete-GPU LLM profile (row 0000018).
- Re-scoring older snapshots.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Mac results | The 3 existing profiles stay byte-identical | JSON comparison per profile |

## Scenario Paths

**Happy path:**

> The reader picks Homelab on the find page and reads the new ranking.

**First-run path:**

> Older snapshots keep 3 profiles. Their reports stay as published.

**Error / sad path:**

> A weight typo breaks the sum of 100. `pnpm backend validate` fails.

**Cross-session continuity:**

> The profile id `homelab` stays stable in URLs.

## Acceptance Criteria

- [ ] The homelab profile validates, scores, and leaves the other 3 profiles byte-identical.
- [ ] The methodology page explains cross-platform comparison, and no copy claims Macs alone.
