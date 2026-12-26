---
title: "Requirement: REQ-003 - opencl-scoring"
summary: "Scoring, reports, and CSV use the OpenCL score for the GPU share."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-003 - opencl-scoring

**Feature:** 0000010-opencl-gpu-metric
**Source:** US-002, US-003
**Priority:** must-have

## User Story

As a reader, I see rankings whose GPU share uses OpenCL, so that Mac and PC GPU scores compare.

## Functional Requirements
- `@mvi/scoring` names the GPU input `gpu`.
- `classify` reads `chip.geekbench.openCl`. A missing score excludes the listing with "No verified Geekbench OpenCL score for {chip}."
- `buildResults` writes `gpuBenchmark: 'opencl'` and copies `openCl` onto each listing chip.
- `report.md` names OpenCL. `ranking.csv` gains `geekbench_opencl` after `geekbench_metal`.
- `results/2026-12-06/` and the golden files regenerate from the refreshed chips.

## Acceptance Criteria
- [ ] AC-1: GPU share uses OpenCL
  - Given two chips with equal Metal and different OpenCL scores
  - When a profile weights the GPU
  - Then the chip with the higher OpenCL score has the higher GPU component
- [ ] AC-2: Missing OpenCL
  - Given a chip with Metal but no OpenCL
  - When a profile weights the GPU
  - Then scoring excludes the listing with reason `missing-benchmark` and a message naming OpenCL
- [ ] AC-3: Reports name OpenCL
  - Given the regenerated 2026-12-06 results
  - When the report renders
  - Then `report.md` says OpenCL and `ranking.csv` has a `geekbench_opencl` column

## Dependencies
- REQ-001, REQ-002
