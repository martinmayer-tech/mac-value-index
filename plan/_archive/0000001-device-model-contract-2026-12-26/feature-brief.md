---
title: "Feature Brief - device-model-contract"
summary: "Adds a device class and an operating system to every listing, so later features can add PCs and servers."
status: "approved"
version: "0.1.0"
---
# Feature Brief - device-model-contract

**Feature ID:** 0000001-device-model-contract

## Business Goal

The index can only describe Apple silicon Macs today. Every later roadmap row needs each listing to state its device class and its operating system. This feature adds both fields and keeps every published Mac ranking unchanged.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Device class and OS fields | As a maintainer, I tag each listing with a device class and an OS, so that the index can hold PCs and servers later | must-have | 1 |
| Mac regression guard | As a reader, I see the same Mac rankings after the change, so that I can trust the published results | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| contracts | component-pack | existing | zod schemas for every data file |
| backend | component-pack | existing | Collect, score, and report |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| `data/listings/` | backend | web (read only, through results) |
| `results/` | backend | web (read only) |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| backend | web | committed JSON files | `packages/contracts` schemas |

## Stack

| Concern | Decision |
|---------|----------|
| Language | TypeScript 6 |
| Runtime | Node.js 22 |
| Framework | none (CLI) |
| Frontend | Astro 7, unchanged |
| Database | none (JSON files) |
| ORM | none |
| Testing | Vitest |
| IaC | none |
| Cloud | GitHub Pages |
| Compute | GitHub Actions |
| CI | GitHub Actions |
| Build target | ci-only |

## Scope Boundaries

### In Scope
- `DEVICE_CLASSES` and `OPERATING_SYSTEMS` constants and zod enums.
- `deviceClass` and `os` fields on the listing schema, with input defaults of `mac` and `macos`.
- Every Mac adapter sets both fields.
- Regenerated `results/` for the latest snapshot.

### Out of Scope
- CPU and GPU benchmark parts for PCs (roadmap row 2).
- Any PC or server source (rows 3, 5, 6, and 7).
- Site filters (row 4).

### Deferred
- New form factors such as `mini`, `tower`, and `rack`. Rows 6 and 7 add them when they add those classes.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Determinism | Byte-identical results across two score runs | CI determinism check |
| Regression | Zero changed ranking entries for the 2026-12-06 snapshot | Test compares regenerated rankings to the committed ones |
| Performance | `pnpm backend score` time stays within 10% of the baseline | Wall clock before and after |

## Scenario Paths

**Happy path:**

> Collect sets `deviceClass` and `os` on each Mac listing. Scoring then gives the same rankings as before.

**First-run path:**

> Older snapshots parse with the defaults. The first score run after the change needs no data migration.

**Error / sad path:**

> A listing with an unknown device class or OS fails validation with a field path. `pnpm backend validate` exits 2.

**Cross-session continuity:**

> Every artifact commits at once. An interrupted run resumes from the build log.

## Acceptance Criteria

- [ ] A listing without `deviceClass` or `os` parses to `mac` and `macos`.
- [ ] A listing with an unknown `deviceClass` or `os` fails validation.
- [ ] Every Mac adapter emits `deviceClass: mac` and `os: macos`.
- [ ] Every ranking entry for the 2026-12-06 snapshot matches the committed results.
- [ ] `pnpm backend validate` passes on every committed data file.
