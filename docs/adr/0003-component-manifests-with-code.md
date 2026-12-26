---
title: "ADR 0003: Component manifests live with the existing code"
summary: "Each component keeps its code in apps/ or packages/. Its component.yml and docs sit beside that code, not under src/."
status: "accepted"
component: "contracts"
version: "0.1.0"
---
# ADR-0003 - Component manifests live with the existing code

**Feature:** 0000001-device-model-contract
**Component:** contracts
**Decided by:** agent
**File:** `docs/adr/0003-component-manifests-with-code.md`
**Date:** 2026-12-25T20:24:54Z

## Context

CLAUDE.md requires a `component.yml` and docs for every component. The pack layout puts components under `src/{component-id}/`. This repo is a pnpm workspace with code in `apps/` and `packages/`. Its build, CI, and imports depend on those paths.

## Decision

- Write each manifest beside its code: `packages/contracts/component.yml` and `apps/backend/component.yml`.
- Write each data contract at `{component path}/docs/data-contract.md`.
- List the manifests in `product.yml`.
- Assign data ownership as follows. `backend` owns `data/listings/`, `data/chips.json`, `data/metal-scores.yaml`, and `results/`. `contracts` owns no data, only the schemas.
- Add manifests for `web`, `scoring`, and `config` when a run first touches them.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Move every package under `src/` | Matches the pack layout | Rewrites workspace globs, tsconfig references, CI, and imports | A large path move with no reader benefit |
| Manifests under `src/{id}/` that point at `apps/` or `packages/` | Pack paths stay | Docs sit apart from the code they describe | Splits each component across two trees |

## Affected Components

| Component | Impact |
|-----------|--------|
| contracts | Gains `component.yml` |
| backend | Gains `component.yml` and a data contract |

## Consequences

**Positive:**
- No path move. Imports and CI stay as they are.

**Negative:**
- Pack scripts that assume `src/` may need the path from `product.yml`.

**Risks:**
- A pack check looks only under `src/` and misses the manifests. The consistency check runs in P1 to catch it.

## Related ADRs

- 0002 - related-to
