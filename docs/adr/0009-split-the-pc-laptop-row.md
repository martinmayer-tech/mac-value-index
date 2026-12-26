---
title: "ADR 0009: Ship the OpenCL GPU metric before the first PC source"
summary: "Roadmap row 3 splits in two. A new row moves the GPU metric to OpenCL for Macs first. The PC laptop source follows it."
status: "accepted"
component: "backend"
version: "0.1.0"
---
# ADR-0009 - Ship the OpenCL GPU metric before the first PC source

**Feature:** 0000010-opencl-gpu-metric
**Component:** backend
**Decided by:** agent
**File:** `docs/adr/0009-split-the-pc-laptop-row.md`
**Date:** 2026-12-26T15:22:45Z

## Context

Row 3 had to add a PC source, a neutral results model, and the OpenCL switch for Macs (ADR-0007) at once. Each profile weights the GPU score, and Mac scores use Metal today. A PC listing cannot rank against Macs until both use one GPU API. The switch changes every published Mac score, so it needs its own ADR and review.

## Decision

- Add row 3, `0000010-opencl-gpu-metric`. Mac chips gain Geekbench 6 OpenCL scores, and the GPU metric uses OpenCL.
- Move `0000003-pc-laptop-first-source` to row 4. It adds the Laptops Direct source and the neutral results model.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep row 3 whole | One PR | About ten requirements across contracts, backend, and site. One review covers a Mac score change and a new source | Too large to review |
| PC source first, OpenCL later | PCs sooner | PC results would mix Metal and OpenCL scores | Breaks the like-for-like goal |
| Split the neutral results model out too | Smaller PCs row | The model has no use without a PC listing | No visible outcome alone |

## Affected Components

| Component | Impact |
|-----------|--------|
| backend | Two runs instead of one |

## Consequences

**Positive:**
- The Mac score change ships alone, so review can check it in isolation.

**Negative:**
- One more run before PCs appear in results.

**Risks:**
- None beyond the delay.

## Related ADRs

- 0001 - amends
- 0007 - depends-on
