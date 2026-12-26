---
title: "ADR 0012: Score the GPU share on the GPU alone when bandwidth does not apply"
summary: "A PC listing has no sourced memory bandwidth, so its GPU-and-bandwidth share is the normalised OpenCL score alone."
status: "accepted"
component: "scoring"
version: "0.1.0"
---
# ADR-0012 - Score the GPU share on the GPU alone when bandwidth does not apply

**Feature:** 0000011-pc-listing-model
**Component:** scoring
**Decided by:** agent
**File:** `docs/adr/0012-gpu-only-share-without-bandwidth.md`
**Date:** 2026-12-26T16:08:36Z

## Context

Every profile splits the GPU-and-bandwidth share 50 to 50 between OpenCL and memory bandwidth. Apple states a bandwidth for each chip, and EveryMac quotes it. A PC's bandwidth depends on the RAM fitted, and no vetted source states it per listing. Notebookcheck lists the RAM types a CPU supports, not a figure. The north star forbids estimates.

## Decision

- A PC listing scores the GPU-and-bandwidth share on its normalised OpenCL score alone.
- `@mvi/scoring` takes a null bandwidth as "does not apply". The best bandwidth ignores null inputs.
- A Mac chip with no bandwidth figure still drops out, as before. Mac inputs never pass null.
- Memory headroom for a PC is system RAM minus the profile reservation, the same rule as Macs. VRAM waits for the LLM box profile row.
- Normalisation runs across every class in a snapshot, so Macs and PCs share one scale.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Exclude PCs from profiles that weight bandwidth | No new rule | Every profile weights bandwidth, so no PC would ever rank | Defeats the north star |
| Estimate bandwidth from the RAM type | Keeps the 50 to 50 split | An estimate, and the fitted RAM is often not stated | Breaks the evidence rule |
| Score bandwidth as zero | No new rule | Halves every PC's share for missing data, not for weak hardware | Misleads the reader |
| Normalise each class on its own | Mac scores never move | Scores stop comparing across classes | Defeats the north star |

## Affected Components

| Component | Impact |
|-----------|--------|
| scoring | Null bandwidth input |
| backend | PC inputs pass null bandwidth |
| web | Custom scoring accepts null bandwidth from row 5 |

## Consequences

**Positive:**
- PCs rank on sourced figures only.
- Mac-only snapshots give byte-identical results.

**Negative:**
- A PC's share leans fully on its GPU, while a Mac's share also rewards bandwidth. A Mac with low bandwidth compares worse than its GPU alone suggests.

**Risks:**
- A mixed snapshot moves Mac normalised scores when a PC sets a new best. The methodology page must state it from row 5.

## Related ADRs

- 0010 - related-to
- 0013 - related-to
