---
title: "Requirement: REQ-002 - notebookcheck-part-parser"
summary: "Reads Geekbench 6 CPU and OpenCL GPU averages from Notebookcheck pages."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - notebookcheck-part-parser

**Feature:** 0000002-cross-platform-benchmarks
**Source:** US-002
**Priority:** must-have

## User Story

As a maintainer, I rebuild the parts table from Notebookcheck with one command, so that scores stay current and sourced.

## Functional Requirements
- `parseNotebookcheckCpu(html, url)` returns the name and the Geekbench 6 single-core and multi-core averages.
- `parseNotebookcheckPcGpu(html, url)` returns the name and the Geekbench 6 `GPU OpenCL` average.
- Both read the newest Geekbench 6.x block. They ignore Geekbench 7 and any other API.
- A page with no matching block returns null scores, not an error.

## Acceptance Criteria
- [ ] AC-1: CPU page
  - Given the recorded Intel Core Ultra 7 155H page
  - When `parseNotebookcheckCpu` reads it
  - Then it returns the Geekbench 6.7.1 single-core and multi-core averages from that page
- [ ] AC-2: GPU page
  - Given the recorded NVIDIA GeForce RTX 4060 Laptop GPU page
  - When `parseNotebookcheckPcGpu` reads it
  - Then it returns the Geekbench 6.7.1 OpenCL average, not the Vulkan one
- [ ] AC-3: No block
  - Given a page with no Geekbench 6 block
  - When either parser reads it
  - Then the scores are null and the name is still read

## Dependencies
- REQ-001
