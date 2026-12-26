---
title: "Requirement: REQ-001 - opencl-fields"
summary: "Schema fields for OpenCL scores and the snapshot's GPU API."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - opencl-fields

**Feature:** 0000010-opencl-gpu-metric
**Source:** US-001, US-003
**Priority:** must-have

## User Story

As a maintainer, I store a sourced OpenCL score for every Mac chip, so that Macs and PCs share a GPU API.

## Functional Requirements
- `geekbenchScoresSchema` gains `openCl: positiveIntSchema.nullable().default(null)`.
- `listingChipSchema` gains `openCl: positiveIntSchema.nullable().default(null)`.
- `resultsSchema` gains `gpuBenchmark: z.enum(['metal', 'opencl']).default('metal')`.
- `GPU_BENCHMARKS` and `gpuBenchmarkSchema` live in `constants.ts` and `common.ts`.

## Acceptance Criteria
- [ ] AC-1: Older files parse
  - Given the committed `results/2026-11-29/results.json`
  - When `resultsSchema` parses it
  - Then `gpuBenchmark` is `metal` and every listing chip has `openCl: null`
- [ ] AC-2: New fields validate
  - Given a chip with `openCl: 0`
  - When `chipVariantSchema` parses it
  - Then it fails at path `geekbench.openCl`
- [ ] AC-3: Unknown API fails
  - Given results with `gpuBenchmark: vulkan`
  - When `resultsSchema` parses them
  - Then it fails at path `gpuBenchmark`

## Dependencies
- None
