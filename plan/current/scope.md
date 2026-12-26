---
title: "Scope - cross-platform-benchmarks"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.1.0"
---
# Scope - cross-platform-benchmarks

**Feature:** 0000002-cross-platform-benchmarks
**Version:** 0.3.0

## In Scope

- `pcPartsFileSchema` and `pcPartsWantedSchema` in `packages/contracts`.
- Notebookcheck CPU and GPU parsers in `apps/backend/src/parts/`.
- `pnpm backend parts`, and `validate` support for both files.
- A seeded `data/pc-parts-wanted.yaml` and a real `data/pc-parts.json`.
- Doc updates in `docs/mac-value-index-backend.md` and `docs/source-proposal.md`.

## Out of Scope

- Any scoring change, and OpenCL scores for Apple chips (roadmap row 3).
- PC listings and sources (rows 3, 5, and 6).
- Server CPUs (row 7).

## Deferred

- Part discovery from listings. Row 3 adds parts to the wanted list as its source needs them. Nothing here blocks on it.
