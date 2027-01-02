---
title: "ADR 0024: Pack find island figures into strings"
summary: "Each row's per-profile figures travel to the find island as one packed string."
status: "accepted"
component: "web"
version: "0.1.0"
---
# ADR-0024 - Pack find island figures into strings

**Feature:** 0000019-saving-vs-new
**Component:** web
**Decided by:** agent
**File:** `docs/adr/0024-pack-find-island-figures.md`
**Date:** 2027-01-02T16:21:15Z

## Context

- PR 28 failed the CI Lighthouse budget on performance, at 0.78 against 0.9.
- A fourth profile (ADR-0021) grew the find island props to 543 KB. Astro tags every value in props, so each figure costs about 10 bytes of wrapping.
- ADR-0017 already packs the price history into one string for the same reason.

## Decision

- `encodeRankingData` packs each row's figures per profile, in profile order, as comma-separated fields. Semicolons separate profiles.
- The island decodes them once with `decodeRankingData`.
- Build-time pages keep the plain rows.
- Packing fails the build if a model class holds a separator.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|--------------|
| Drop the fourth profile from the island | Smallest props | Readers lose the homelab profile on the find page | Breaks ADR-0021 |
| Load figures as a separate JSON file | Props stay tiny | A second request, and a fetch in the island | More moving parts than packing |
| Raise the Lighthouse budget | No code change | Hides a real weight gain | The budget guards readers |

## Consequences

- `/find/` falls from 74,821 B to 61,848 B with gzip -9, and from 1.03 MB to 697 KB raw.
- Local Lighthouse runs show no clear change in blocking time. Style and layout after hydration dominate it.
