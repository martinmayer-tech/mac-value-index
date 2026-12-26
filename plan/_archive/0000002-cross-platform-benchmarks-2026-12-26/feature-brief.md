---
title: "Feature Brief - cross-platform-benchmarks"
summary: "Builds a PC CPU and GPU benchmark table from Notebookcheck with Geekbench 6 scores."
status: "approved"
version: "0.1.0"
---
# Feature Brief - cross-platform-benchmarks

**Feature ID:** 0000002-cross-platform-benchmarks

## Business Goal

PC listings need CPU and GPU scores from the same benchmark family as Macs. This feature builds `data/pc-parts.json` from Notebookcheck's Geekbench 6 averages. It changes no Mac score.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| PC parts schema | As a maintainer, I store PC CPU and GPU scores in a validated file, so that PC listings can point at them | must-have | 1 |
| Parts collector | As a maintainer, I rebuild the parts table from Notebookcheck with one command, so that scores stay current and sourced | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| contracts | component-pack | existing | `pcPartsFileSchema` and `pcPartsWantedSchema` |
| backend | component-pack | existing | Notebookcheck parser, collector, and `parts` command |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| `data/pc-parts.json` | backend | none yet |
| `data/pc-parts-wanted.yaml` | humans, read by backend | none |

## Stack

TypeScript 6, Node.js 22, pnpm, zod 4, `cheerio`, Vitest. No new dependency.

## Scope Boundaries

### In Scope
- Schemas for the parts file and the wanted list.
- A parser for Notebookcheck CPU and GPU pages.
- `pnpm backend parts`, and `validate` support for both files.
- A seeded wanted list and a first real `data/pc-parts.json`.

### Out of Scope
- Any scoring change, and OpenCL for Apple chips (row 3).
- Server CPUs (row 7).

### Deferred
- Automatic discovery of parts from listings. Row 3 adds parts as its source needs them.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Politeness | At most 1 request per second to Notebookcheck | The existing `HttpClient` rate limit |
| Coverage | At least 90% of seeded parts have a Geekbench 6 score | Count in the command output |
| Determinism | The same pages give a byte-identical file | Unit test on recorded responses |

## Scenario Paths

**Happy path:**

> `pnpm backend parts` reads each wanted page and writes CPU and GPU scores with source URLs.

**First-run path:**

> With no parts file, the command writes a new one from the wanted list.

**Error / sad path:**

> A failed page gives a warning. The part stays with null scores and a note.

**Cross-session continuity:**

> The command writes the file once at the end, so an interrupted run leaves the old file intact.

## Acceptance Criteria

- [ ] A CPU page yields Geekbench 6 single-core and multi-core averages.
- [ ] A GPU page yields the Geekbench 6 OpenCL average, never Vulkan, Metal, or Geekbench 7.
- [ ] `pnpm backend parts` writes a file that `pnpm backend validate` accepts.
- [ ] A part with no Geekbench 6 block stays in the file with null scores.
- [ ] Mac rankings stay identical.
