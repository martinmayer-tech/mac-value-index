---
title: "Scope - pc-listing-model"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.1.0"
---
# Scope - pc-listing-model

**Feature:** 0000011-pc-listing-model
**Version:** 0.5.0

## In Scope

- PC hardware fields and the hardware rule in `packages/contracts`.
- A null bandwidth input in `packages/scoring`.
- PC scoring, names, the report, and the CSV in `apps/backend`.
- The PC guard in `apps/web`.
- The data contract, the backend spec, ADR-0012, and ADR-0013.

## Out of Scope

- PC source adapters (row 6).
- Site rendering of PC rows and the class filter (row 5).
- Server metrics and VRAM headroom.

## Deferred

- New-versus-refurbished comparison for PCs. Backlog entry.
