---
title: "Scope - device-model-contract"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.1.0"
---
# Scope - device-model-contract

**Feature:** 0000001-device-model-contract
**Version:** 0.2.0

## In Scope

- `DEVICE_CLASSES` and `OPERATING_SYSTEMS` constants and zod enums in `packages/contracts`.
- `deviceClass` and `os` on `listingSchema`, with input defaults `mac` and `macos`.
- `deviceClass` and `os` on the backend `rawListingSchema`, set by the four Mac adapters.
- Regenerated `results/2026-12-06/` with unchanged rankings, plus a regression test.
- `component.yml` and a data contract for `contracts` and `backend`.
- Doc updates in `docs/mac-value-index-system-overview.md` and `docs/mac-value-index-backend.md`.

## Out of Scope

- CPU and GPU benchmark parts for PCs (roadmap row 2).
- Any PC or server source (rows 3, 5, 6, and 7).
- Site filter by device class (row 4).
- Rewriting historical snapshots under `data/listings/`.

## Deferred

- New form factors `mini`, `tower`, and `rack`. Rows 6 and 7 add them. Nothing in this run blocks on them.
