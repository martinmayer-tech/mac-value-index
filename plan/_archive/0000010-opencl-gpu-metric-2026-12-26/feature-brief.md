---
title: "Feature Brief - opencl-gpu-metric"
summary: "Moves the GPU metric from Geekbench 6 Metal to OpenCL for every class, so Mac and PC GPUs compare like for like."
status: "approved"
version: "0.1.0"
---
# Feature Brief - opencl-gpu-metric

**Feature ID:** 0000010-opencl-gpu-metric

## Business Goal

The north star needs one GPU API across classes. Macs rank on Geekbench 6 Metal today, which PCs lack. This feature adds OpenCL scores to Mac chips and ranks every listing on OpenCL. It changes published Mac scores, and ADR-0010 records why.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| OpenCL data | As a maintainer, I store a sourced OpenCL score for every Mac chip, so that Macs and PCs share a GPU API | must-have | 1 |
| OpenCL ranking | As a reader, I see rankings whose GPU share uses OpenCL, so that Mac and PC GPU scores compare | must-have | 1 |
| Labels | As a reader, I see which GPU API each snapshot used, so that I read old and new scores right | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| contracts | component-pack | existing | `openCl` fields and `gpuBenchmark` |
| scoring | component-pack | existing | GPU input renamed from `metal` to `gpu` |
| backend | component-pack | existing | Reads OpenCL, scores on it, labels reports |
| web | component-pack | existing | Uses the snapshot's GPU API for scores and labels |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| `data/chips.json` | backend | web reads results only |
| `results/` | backend | web |

## Stack

No change. No new dependency.

## Scope Boundaries

### In Scope
- `openCl` on chips and result listings, and `gpuBenchmark` on results.
- The chips command reads OpenCL from the same Notebookcheck pages.
- Scoring, reports, CSV, and site labels use OpenCL.
- A refreshed `data/chips.json` and `results/2026-12-06/`.

### Out of Scope
- PC listings (row 4) and the site class filter (row 5).
- A rename of the profile key `metal`.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Coverage | Every chip with Metal also has OpenCL | Count in `chips.json` |
| Determinism | Same snapshot gives byte-identical results | CI determinism step |
| Compatibility | Older results files still parse and render | Site build and e2e on old reports |

## Scenario Paths

**Happy path:**

> `pnpm backend chips` writes OpenCL scores, and `pnpm backend score` ranks Macs on OpenCL.

**First-run path:**

> An older results file without OpenCL still parses and renders with Metal labels.

**Error / sad path:**

> A chip without an OpenCL score drops out of rankings that weight the GPU, with the reason shown.

**Cross-session continuity:**

> The site shows the GPU API that each snapshot used.

## Acceptance Criteria

- [ ] Every chip in `chips.json` with a Metal score also has an OpenCL score and a source note.
- [ ] `results/2026-12-06/results.json` names `gpuBenchmark: opencl`, and GPU components use OpenCL.
- [ ] Scoring excludes a chip without OpenCL, with the reason "No verified Geekbench OpenCL score".
- [ ] The site labels GPU figures "OpenCL" for the new snapshot and "Metal" for older ones.
- [ ] ADR-0010 records the Mac score change and its reason.
