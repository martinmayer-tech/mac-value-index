---
title: "ADR 0008: Backend owns the PC parts table, humans own the wanted list"
summary: "The backend writes data/pc-parts.json. Humans and the agent edit data/pc-parts-wanted.yaml, which names the Notebookcheck pages to read."
status: "proposed"
component: "backend"
version: "0.1.0"
---
# ADR-0008 - Backend owns the PC parts table, humans own the wanted list

**Feature:** 0000002-cross-platform-benchmarks
**Component:** backend
**Decided by:** agent
**File:** `docs/adr/0008-pc-parts-data-ownership.md`
**Date:** 2026-12-26T14:47:46Z

## Context

Notebookcheck lists over 1,100 processors and many GPUs. Reading every page wastes requests on parts no UK listing sells. The repo already pairs a generated file with a hand-edited one: `data/chips.json` and `data/metal-scores.yaml`.

## Decision

- `data/pc-parts-wanted.yaml` lists the CPU and GPU pages to read. Humans and the agent edit it.
- `pnpm backend parts` writes `data/pc-parts.json`. Only the backend writes it.
- Each part's id is a slug of its name, set in the wanted list. Later PC listings point at that id.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Read every page in the Notebookcheck lists | No list to keep | Over 1,100 requests a run | Not polite, and most parts are irrelevant |
| Fold PC parts into `chips.json` | One file | Mixes Apple chips with separate CPUs and GPUs | A Mac chip is one part, a PC has two |

## Affected Components

| Component | Impact |
|-----------|--------|
| backend | Owns `data/pc-parts.json` |
| contracts | Defines both schemas |

## Consequences

**Positive:**
- Few requests. A reviewer can see each wanted part in the diff.

**Negative:**
- A new PC source needs its parts added to the list by hand or by the agent.

**Risks:**
- The list misses a part a source sells. Row 3 reports listings whose part has no score.

## Related ADRs

- 0003 - related-to
- 0007 - depends-on
