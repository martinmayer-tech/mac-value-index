---
title: "Requirement: REQ-003 - pc-scoring"
summary: "The score command ranks PC listings beside Macs from the parts table and names them in every output."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-003 - pc-scoring

**Feature:** 0000011-pc-listing-model
**Source:** US-002
**Priority:** must-have

## User Story

As a reader, I see PC listings ranked beside Macs on one scale, so that I compare value across platforms.

## Functional Requirements
- `buildResults` takes the parts table, or null when `data/pc-parts.json` does not exist.
- A PC listing takes Geekbench 6 single-core and multi-core from its CPU and OpenCL from its GPU. Its bandwidth input is null (ADR-0012).
- A missing part score excludes the listing with reason `missing-benchmark`, naming the score and the part id.
- An unknown part id, or a PC listing with no parts table, stops scoring with a `ScoringError`.
- Summaries, conclusions, `report.md`, and `ranking.csv` name a PC by its CPU and GPU.
- New-versus-refurbished comparisons cover Macs only.

## Acceptance Criteria
- [ ] AC-1: Mixed ranking
  - Given a snapshot with Mac and PC listings and a parts table
  - When `buildResults` runs
  - Then both classes rank in one list, and each PC result listing carries `parts`
- [ ] AC-2: Missing score
  - Given a PC listing whose GPU has no OpenCL score
  - When `buildResults` runs
  - Then the exclusions hold it, with a message naming OpenCL and the GPU id
- [ ] AC-3: Mac bytes
  - Given the 2026-12-06 snapshot
  - When `pnpm backend score` and `report` run
  - Then `results/2026-12-06/` has no diff

## Dependencies
- REQ-001, REQ-002
