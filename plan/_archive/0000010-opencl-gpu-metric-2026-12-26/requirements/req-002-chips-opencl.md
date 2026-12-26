---
title: "Requirement: REQ-002 - chips-opencl"
summary: "The chips command reads Geekbench 6 OpenCL averages from the Notebookcheck Apple GPU pages."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - chips-opencl

**Feature:** 0000010-opencl-gpu-metric
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I store a sourced OpenCL score for every Mac chip, so that Macs and PCs share a GPU API.

## Functional Requirements
- `parseNotebookcheckGpu` also returns `openCl`, `openClMin`, `openClMax`, and `openClBenchmark` from the newest Geekbench 6 `GPU OpenCL` block.
- `buildChips` sets `geekbench.openCl` from the Notebookcheck page. The Notebookcheck source note states the OpenCL average and its range.
- The command summary names chips with no OpenCL score.
- A committed `data/chips.json` refreshed on 2026-12-26.

## Acceptance Criteria
- [ ] AC-1: Parser reads OpenCL
  - Given the recorded Apple M1 8-core GPU page
  - When `parseNotebookcheckGpu` reads it
  - Then it returns the OpenCL average and the Metal average from their own blocks
- [ ] AC-2: Builder sets OpenCL
  - Given a chip whose Notebookcheck page has OpenCL
  - When `buildChips` runs
  - Then `geekbench.openCl` holds the average and the source note names OpenCL
- [ ] AC-3: Coverage
  - Given the refreshed `data/chips.json`
  - When counted
  - Then every chip with a Metal score also has an OpenCL score

## Dependencies
- REQ-001
