---
title: "Requirement: REQ-001 - pc-hardware-fields"
summary: "Listings name a Mac chip or a PC CPU and GPU. Result listings and results carry the PC parts."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - pc-hardware-fields

**Feature:** 0000011-pc-listing-model
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I record a PC listing's CPU and GPU by part id, so that its scores come from the sourced parts table.

## Functional Requirements
- `listingSchema.chipId` becomes nullable. Optional `cpuId` and `gpuId` name parts in `data/pc-parts.json`.
- `hardwareIssues(listing)` states the rule: a `mac` listing names a chip and no parts, any other class names both parts and no chip. Snapshots and results apply it.
- `resultListingSchema.chip` becomes nullable. Optional `parts` holds the CPU and GPU names and scores and a label.
- `resultsSchema` gains optional `pcParts` with the CPUs and GPUs used, each with its source.
- Mac-only data leaves every optional field absent.

## Acceptance Criteria
- [ ] AC-1: PC listing parses
  - Given a `laptop-pc` listing with `cpuId`, `gpuId`, and `chipId: null`
  - When a snapshot holding it parses
  - Then it passes
- [ ] AC-2: Hardware rule
  - Given a `mac` listing with a `cpuId`, or a `laptop-pc` listing without a `gpuId`
  - When the snapshot parses
  - Then it fails at that listing with a message naming the rule
- [ ] AC-3: Old data
  - Given `results/2026-12-06/results.json`
  - When it parses
  - Then it passes, and no listing has `parts`

## Dependencies
- None
