---
title: "Feature Brief - pc-listing-model"
summary: "Lets a listing name a PC CPU and GPU from the parts table, and scores PC listings beside Macs."
status: "approved"
version: "0.1.0"
---
# Feature Brief - pc-listing-model

**Feature ID:** 0000011-pc-listing-model

## Business Goal

The north star needs one device model for every class. A listing can name only an Apple chip today. This feature lets a PC listing name a CPU and a GPU from `data/pc-parts.json`. Scoring then ranks it beside Macs on the same metrics. Mac-only snapshots keep byte-identical results.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| PC hardware fields | As a maintainer, I record a PC listing's CPU and GPU by part id, so that its scores come from the sourced parts table | must-have | 1 |
| PC scoring | As a reader, I see PC listings ranked beside Macs on one scale, so that I compare value across platforms | must-have | 1 |
| Site guard | As a maintainer, I get a clear build error if results hold PC rows before the site can show them, so that no page shows wrong figures | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| contracts | component-pack | existing | `cpuId`, `gpuId`, nullable `chipId`, result `parts` and `pcParts` |
| scoring | component-pack | existing | GPU-only share when bandwidth does not apply |
| backend | component-pack | existing | Scores PC listings from the parts table, names and reports them |
| web | component-pack | existing | Refuses PC rows with a clear error |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| `data/pc-parts.json` | backend | none (ADR-0008) |
| `results/` | backend | web |

## Stack

No change. No new dependency.

## Scope Boundaries

### In Scope
- Listing `cpuId` and `gpuId`, nullable `chipId`, and a hardware rule per class.
- Result listing `parts` and results `pcParts`, both left out for Mac-only results.
- PC scoring with the GPU-only share (ADR-0012).
- PC names in summaries, the report, and the CSV.
- A site build error for PC rows.

### Out of Scope
- PC source adapters (row 6) and site rendering of PC rows (row 5).
- Server metrics and VRAM headroom (later rows).

### Deferred
- New-versus-refurbished comparison for PCs. Backlog entry.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Mac compatibility | A Mac-only snapshot gives byte-identical results | CI determinism step and golden tests |
| Determinism | A mixed snapshot gives the same results each run | Test that scores twice |
| Compatibility | Older listings and results still parse | Fixture tests |

## Scenario Paths

**Happy path:**

> A snapshot with PC listings scores them beside Macs from `data/pc-parts.json`.

**First-run path:**

> With no `data/pc-parts.json`, a Mac-only snapshot scores as before.

**Error / sad path:**

> A PC listing whose part has no score drops out with the reason shown. An unknown part id stops scoring with a clear error.

**Cross-session continuity:**

> Older results without `parts` or `pcParts` still parse and render.

## Acceptance Criteria

- [ ] A PC listing with `cpuId` and `gpuId` and no `chipId` parses. A Mac listing needs `chipId` and no part ids.
- [ ] Scoring ranks a PC listing with the GPU-only share, and its result carries `parts` with names and scores.
- [ ] A PC listing whose part lacks a score drops out, with the part id and the missing score named.
- [ ] `results/2026-12-06/` stays byte-identical.
- [ ] The site build fails with a clear message for results that hold PC rows.
- [ ] ADR-0012 records the GPU-only share for PCs.
