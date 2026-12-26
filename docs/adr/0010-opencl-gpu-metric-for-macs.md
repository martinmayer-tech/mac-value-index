---
title: "ADR 0010: Rank every class on Geekbench 6 OpenCL"
summary: "The GPU share of every profile moves from Metal to OpenCL. Published Mac scores change. The profile key keeps its name."
status: "accepted"
component: "backend"
version: "0.1.0"
---
# ADR-0010 - Rank every class on Geekbench 6 OpenCL

**Feature:** 0000010-opencl-gpu-metric
**Component:** backend
**Decided by:** agent
**File:** `docs/adr/0010-opencl-gpu-metric-for-macs.md`
**Date:** 2026-12-26T15:28:00Z

## Context

ADR-0007 chose OpenCL as the one GPU API for every class. Macs still rank on Metal. The north star allows a change to Mac results only when an ADR records it. All 22 Mac chips with Metal also have a Notebookcheck OpenCL average. Apple OpenCL runs at about 60% of Metal.

## Decision

- The GPU share of the "GPU and bandwidth" metric uses `geekbench.openCl` for every listing.
- Results gain `gpuBenchmark: opencl`. Older results default to `metal` and keep their scores.
- The profile key `gpuAndBandwidthSplit.metal` keeps its name and now means the GPU share. A rename needs human approval.
- The chips refresh for this change carries the date 2026-12-26.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep Metal for Macs, OpenCL for PCs | No Mac change | One normalised metric would mix two APIs | Breaks the like-for-like goal |
| Rename the key to `gpu` | Clear name | Destructive schema rename | Needs a human stop for little gain |
| Divide Metal by a fixed ratio | Keeps Metal data | Invents a score | The north star forbids estimates |

## Affected Components

| Component | Impact |
|-----------|--------|
| backend | GPU metric reads OpenCL |
| scoring | GPU input renamed to `gpu` |
| web | Labels follow `gpuBenchmark` |

## Consequences

**Positive:**
- Mac and PC GPU scores share one API.

**Negative:**
- Published Mac scores change. Apple GPUs score lower on OpenCL than on Metal, so Apple's own API no longer shows them at their best.
- A hand-entered score in `data/metal-scores.yaml` no longer fills a ranking gap. It stays as a reference figure.

**Risks:**
- The methodology page must state the Metal gap (row 9).

## Related ADRs

- 0007 - depends-on
- 0009 - related-to
