---
title: "ADR 0013: Name PC hardware by part ids in the listing model"
summary: "A PC listing names a CPU and a GPU from data/pc-parts.json. A Mac listing keeps its chip id."
status: "accepted"
component: "contracts"
version: "0.1.0"
---
# ADR-0013 - Name PC hardware by part ids in the listing model

**Feature:** 0000011-pc-listing-model
**Component:** contracts
**Decided by:** agent
**File:** `docs/adr/0013-pc-hardware-in-the-listing-model.md`
**Date:** 2026-12-26T16:08:36Z

## Context

A listing names one Apple chip by `chipId`, and each result listing copies the chip figures. A PC has a separate CPU and GPU, and `data/pc-parts.json` holds their scores (ADR-0008). The north star needs Mac results to keep their bytes.

## Decision

- `chipId` becomes nullable. Optional `cpuId` and `gpuId` name parts in `data/pc-parts.json`.
- A `mac` listing names a chip and no parts. Any other class names both parts and no chip. Snapshot and results schemas check it.
- A result listing's `chip` becomes nullable. A PC result listing carries `parts` with the names, scores, and a label.
- Results carry optional `pcParts`, the parts used with their sources.
- New fields are optional, not defaulted, so Mac-only results serialise with the same bytes.
- The change widens types and adds fields. It drops and renames nothing, so it needs no human approval (M-005).

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A neutral hardware block on every listing | One shape for every class | Changes every Mac result file | Breaks Mac bytes |
| A synthetic chip per CPU and GPU pair | No schema change | Invents a family, generation, and core counts | Breaks the evidence rule |
| Defaulted null fields | Uniform keys | Adds keys to every Mac result | Breaks Mac bytes |

## Affected Components

| Component | Impact |
|-----------|--------|
| contracts | New fields and the hardware rule |
| backend | Scores and names PC listings |
| web | Refuses PC rows until row 5 |

## Consequences

**Positive:**
- PC listings carry only sourced figures.
- Mac results keep their bytes.

**Negative:**
- Code that reads `chip` must handle null.

**Risks:**
- A consumer that assumes `chip` exists breaks on a PC row. The web guard covers the site.

## Related ADRs

- 0008 - related-to
- 0011 - related-to
- 0012 - related-to
