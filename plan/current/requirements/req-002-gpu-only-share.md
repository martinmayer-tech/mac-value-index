---
title: "Requirement: REQ-002 - gpu-only-share"
summary: "With no bandwidth figure, the GPU-and-bandwidth share is the normalised GPU score alone."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - gpu-only-share

**Feature:** 0000011-pc-listing-model
**Source:** US-002
**Priority:** must-have

## User Story

As a reader, I see PC listings ranked beside Macs on one scale, so that I compare value across platforms.

## Functional Requirements
- `ScoreInput.memoryBandwidthGbPerSec` accepts null.
- For a null input, the GPU-and-bandwidth share equals the normalised GPU score.
- The best bandwidth in a snapshot ignores null inputs.

## Acceptance Criteria
- [ ] AC-1: GPU-only share
  - Given two inputs, one with bandwidth and one with null
  - When `scoreListings` runs
  - Then the null input's share equals its normalised GPU score
- [ ] AC-2: Mac inputs unchanged
  - Given inputs that all have bandwidth
  - When `scoreListings` runs
  - Then every figure matches the figure before this change

## Dependencies
- None
