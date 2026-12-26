---
title: "Risk Register - cross-platform-benchmarks"
summary: "Risks and logged assumptions for the benchmarks run."
status: "active"
version: "0.1.0"
---
# Risk Register - cross-platform-benchmarks

**Feature:** 0000002-cross-platform-benchmarks

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The parser reads a Geekbench 7 or Vulkan block as Geekbench 6 OpenCL | medium | high | Heading regex accepts Geekbench 6 OpenCL only. A test uses a page that holds both | open |
| R-002 | operational | Notebookcheck rate-limits or blocks the run | low | medium | Existing `HttpClient` honours `robots.txt` and its rate limit. Failed pages keep null scores | open |
| R-003 | compliance | Notebookcheck terms forbid reuse of figures | low | high | The repo vetted Notebookcheck for Metal scores in `docs/source-proposal.md`. Every figure links its page | open |
| R-004 | technical | A wanted URL points at the wrong part | medium | medium | The parsed name is stored, so review of the PR diff shows it | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | CPU pages share the GPU page markup | The CPU parser needs its own selectors |
