---
title: "ADR 0021: Add a homelab profile and defer the discrete-GPU profile"
summary: "A homelab profile ships now. The discrete-GPU LLM profile waits for VRAM data and PC listings."
status: "accepted"
component: "backend"
version: "0.1.0"
---
# ADR-0021 - Add a homelab profile and defer the discrete-GPU profile

**Feature:** 0000008-profiles-and-methodology
**Component:** backend
**Decided by:** agent
**File:** `docs/adr/0021-add-a-homelab-profile-and-defer-the-gpu-profile.md`
**Date:** 2027-01-02T15:33:58Z

## Context

- The north star adds a homelab profile and a local-LLM profile that counts discrete-GPU VRAM as model headroom.
- `data/pc-parts.json` holds no VRAM figure, and no PC listing ships yet (ADR-0016).
- Stability, the count of listings in every profile's top 10, spans all profiles. A fourth profile changes it.

## Decision

- `profiles/homelab.yaml` ships. Weights: multi-core 35, memory headroom 30, usable storage 20, single-core 10, GPU and bandwidth 5.
- It reserves 8 GB of RAM and 100 GB of SSD for the host, with floors of 16 GB and 256 GB.
- The 2027-01-02 results gain the homelab ranking. Older snapshots keep their published 3 profiles.
- The 3 existing profiles keep every score, rank, and pick. Stability moves from 4 listings to 3, and the conclusion text now says "all 4 profiles".
- The Mac regression test rebuilds its baseline with the baseline's own profiles. The north star limit covers the same snapshot and the same profiles.
- The discrete-GPU LLM profile moves to row 0000018, after the first PC source. It needs vendor VRAM figures and PC listings.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|--------------|
| Ship the GPU profile now with RAM as headroom | Both profiles in one run | It would rank Macs like memory-heavy and claim a VRAM rule it does not apply | Misleads readers |
| Keep stability over the first 3 profiles only | Old text unchanged | Stability would ignore a published profile | Stability should mean every profile |
| Re-score every older snapshot | One profile set everywhere | Changes published reports | Published reports stay as published |

## Consequences

- The find page offers Homelab for the latest snapshot.
- Row 0000018 adds VRAM to the PC parts contract before its profile ships.
