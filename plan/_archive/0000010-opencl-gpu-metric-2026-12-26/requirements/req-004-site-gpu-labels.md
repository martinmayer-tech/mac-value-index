---
title: "Requirement: REQ-004 - site-gpu-labels"
summary: "The site labels and rescores GPU figures with the snapshot's GPU API."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-004 - site-gpu-labels

**Feature:** 0000010-opencl-gpu-metric
**Source:** US-002, US-003
**Priority:** must-have

## User Story

As a reader, I see which GPU API each snapshot used, so that I read old and new scores right.

## Functional Requirements
- `ranking-data.ts` takes each row's GPU score from `openCl` when `gpuBenchmark` is `opencl`, else from `metal`.
- The custom-weight scoring in `view-state.ts` uses that GPU score.
- `FindMac.tsx`, `methodology.astro`, and `sources.astro` name the API from `gpuBenchmark`: "OpenCL" or "Metal".
- The `gpu` URL parameter keeps its name.

## Acceptance Criteria
- [ ] AC-1: New snapshot labels
  - Given the 2026-12-06 results with `gpuBenchmark: opencl`
  - When the site builds
  - Then the find page and methodology page say "OpenCL"
- [ ] AC-2: Old snapshot labels
  - Given the 2026-11-14 report page
  - When it renders
  - Then it keeps the Metal wording
- [ ] AC-3: Custom scores match
  - Given the default profile weights in the custom panel
  - When the site rescores
  - Then the order matches the backend ranking

## Dependencies
- REQ-003
