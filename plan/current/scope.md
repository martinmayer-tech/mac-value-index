---
title: "Scope - opencl-gpu-metric"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.1.0"
---
# Scope - opencl-gpu-metric

**Feature:** 0000010-opencl-gpu-metric
**Version:** 0.4.0

## In Scope

- `openCl` and `gpuBenchmark` fields in `packages/contracts`.
- The `gpu` input in `packages/scoring`.
- OpenCL reads in `pnpm backend chips`, OpenCL scoring, report and CSV wording.
- Site labels and custom scoring in `apps/web`.
- A refreshed `data/chips.json`, `results/2026-12-06/`, and the golden files.
- Profile comments, the backend and frontend specs, and the README.

## Out of Scope

- PC listings (row 4) and the class filter (row 5).
- A rename of the profile key `gpuAndBandwidthSplit.metal`.
- Changes to the 2026-11-14 and 2026-11-29 results.

## Deferred

- None.
