---
title: "Requirement: REQ-001 - neutral-hardware-view"
summary: "Every site listing carries one hardware view, from its Mac chip or its PC parts."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - neutral-hardware-view

**Feature:** 0000004-site-class-filter
**Source:** US-001
**Priority:** must-have

## User Story

As a reader, I see a PC's CPU and GPU where a Mac shows its chip, so that I read both classes the same way.

## Functional Requirements
- `SiteListing.hardware` holds a label, a short name, core counts where known, and the CPU, GPU, and bandwidth figures.
- A Mac takes them from `chip`. A PC takes them from `parts`, with no core counts and no bandwidth.
- The winner card, the top 10, the excluded list, the chart, and the island rows read `hardware`.
- The loader no longer refuses PC rows.

## Acceptance Criteria
- [ ] AC-1: Mac view
  - Given a committed Mac snapshot
  - When the loader reads it
  - Then each `hardware` label equals the chip label, and each page renders as before
- [ ] AC-2: PC view
  - Given a mixed fixture with PC laptops
  - When the loader reads it
  - Then each PC `hardware` label equals its parts label, with null core counts and bandwidth

## Dependencies
- None
