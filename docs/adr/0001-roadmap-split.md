---
title: "ADR 0001: Roadmap split for PCs and servers"
summary: "The agent splits the north star into eight thin vertical features. The device model comes first, then benchmarks, then one class at a time."
status: "accepted"
component: "plan"
version: "0.1.0"
---
# ADR-0001 - Roadmap split for PCs and servers

**Feature:** roadmap
**Decided by:** agent
**File:** `docs/adr/0001-roadmap-split.md`
**Date:** 2026-12-25T20:19:32Z

## Context

The north star adds three device classes, a shared device model, cross-platform benchmarks, server metrics, new profiles, and site changes. The roadmap must ship each outcome as its own feature, with the walking skeleton first.

## Decision

Use eight features in this order:

1. Platform-neutral device model, with Macs migrated and byte-identical.
2. Cross-platform benchmark data.
3. PC laptops from a first source, end to end.
4. Device class and OS filter on the site.
5. Second PC laptop source.
6. Desktop and mini PCs.
7. Servers with server metrics.
8. New profiles and the methodology page.

The device model is the walking skeleton. Every later feature depends on it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One feature per layer (schema, all sources, all scoring, site) | Fewer PRs | No visible outcome until the end. Large, risky PRs. | Breaks the thin-slice rule. |
| One feature per device class, each with its own schema change | Each class ships whole | The schema changes three times. Mac results risk drift each time. | The shared model belongs first. |
| Servers before laptops | Server metrics drive the schema early | Server sources are the least certain on the network allowlist | Laptops have allowed sources now, so they prove the path first. |

## Affected Components

| Component | Impact |
|-----------|--------|
| plan | Sets the feature order in `plan/roadmap.md`. |

## Consequences

**Positive:**
- Each feature ships one visible outcome.
- The Mac regression check runs from the first feature onwards.

**Negative:**
- The site shows no PC class until feature 4 and 20 scored listings.

**Risks:**
- Server sources may not exist on the network allowlist. Feature 7 may need the human to allow a host.
