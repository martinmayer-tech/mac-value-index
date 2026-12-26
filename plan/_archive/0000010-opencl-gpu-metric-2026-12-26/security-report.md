---
title: "Security Report - opencl-gpu-metric"
summary: "Security review of the OpenCL switch across contracts, backend, and site."
status: "active"
version: "0.1.0"
---
# Security Report - opencl-gpu-metric

**Feature:** 0000010-opencl-gpu-metric

## Summary

The feature reads one more block from pages the backend already fetches. It adds no dependency, host, secret, or input path. The site stays static and makes no network call.

Overall risk rating: **low**. The two `domutils` advisories from ADR-0006 still apply.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | dependency | backend | GHSA-42h4-gpjh-8xhf: `domutils` `removeSubsets()` CPU use through `cheerio`. No new caller | Accepted by the human (ADR-0006). Backlog 0000009 | accepted |
| S-002 | high | dependency | backend | GHSA-67qx-9g9r-35qr: `domutils` `getFeed()`. No caller | Accepted by the human (ADR-0006) | accepted |
| S-003 | informational | injection | backend | The OpenCL figure passes the same zod check and `whole()` guard as Metal in `apps/backend/src/chips/notebookcheck.ts` | none | mitigated |
| S-004 | informational | injection | web | `gpuLabel` comes from a closed enum map, `GPU_BENCHMARK_LABELS`. Astro escapes it | none | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| domutils | 3.2.2 | GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr | high | none (accepted, ADR-0006) |
| none added | none | none | none | none |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Wrong GPU score published | Markup change mislabels a block | backend | low | medium | Heading regex for Geekbench 6 OpenCL. The source note stores the heading and range | none |
| Site and backend disagree | Different GPU input | web | low | medium | One `gpuScore` field. A test reproduces every published rank | none |
