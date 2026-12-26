---
title: "ADR 0007: Notebookcheck Geekbench 6 scores, with OpenCL for GPUs"
summary: "PC CPU and GPU scores come from Notebookcheck's Geekbench 6 averages. GPU compute uses OpenCL, the one API that Notebookcheck publishes for Apple and PC GPUs."
status: "accepted"
component: "backend"
version: "0.1.0"
---
# ADR-0007 - Notebookcheck Geekbench 6 scores, with OpenCL for GPUs

**Feature:** 0000002-cross-platform-benchmarks
**Component:** backend
**Decided by:** agent
**File:** `docs/adr/0007-notebookcheck-opencl-for-pc-parts.md`
**Date:** 2026-12-26T14:47:46Z

## Context

The north star needs one benchmark family across Macs and PCs, and one GPU API. Mac CPU scores come from EveryMac and Mac GPU scores from Notebookcheck's Geekbench 6 Metal averages. On 2026-12-26 Geekbench Browser returned HTTP 403 behind a Cloudflare bot check.

## Decision

- Read PC CPU scores from Notebookcheck's Geekbench 6 single-core and multi-core averages.
- Read PC GPU scores from Notebookcheck's Geekbench 6 `GPU OpenCL` averages.
- Take the newest 6.x block on each page. Ignore Geekbench 7.
- Row 3 moves the ranking's GPU metric to OpenCL for every class, Macs included, with its own ADR. This row changes no score.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Geekbench Browser charts | Largest sample | Cloudflare bot check | The north star forbids a bypass |
| Vulkan for GPUs | Modern API | Notebookcheck's Apple pages lack it | Macs would have no score |
| Metal for Macs, OpenCL for PCs | No Mac change | Scores from two APIs do not compare | Breaks the like-for-like goal |

## Affected Components

| Component | Impact |
|-----------|--------|
| backend | New parser and command |
| contracts | New parts schema |

## Consequences

**Positive:**
- One source family covers Apple, Intel, AMD, and NVIDIA parts.

**Negative:**
- Notebookcheck tests fewer machines than Geekbench's user averages, so some parts have no score.
- OpenCL understates Apple GPUs against Metal. Row 3 must state it on the methodology page.

**Risks:**
- Notebookcheck changes its markup. The recorded-response tests fail first.

## Related ADRs

- 0002 - related-to
