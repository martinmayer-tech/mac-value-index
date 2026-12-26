---
title: "ADR 0006: Accept two domutils advisories until cheerio updates"
summary: "The human accepts GHSA-42h4-gpjh-8xhf and GHSA-67qx-9g9r-35qr. pnpm audit ignores the two ids until cheerio depends on domutils 4.1.0 or later."
status: "accepted"
component: "backend"
version: "0.1.0"
---
# ADR-0006 - Accept two domutils advisories until cheerio updates

**Feature:** 0000001-device-model-contract
**Component:** backend
**Decided by:** human. The agent proposed the options below and the human accepted the risk on 2026-12-26.
**File:** `docs/adr/0006-accept-domutils-advisories.md`
**Date:** 2026-12-26T14:18:05Z

## Context

ADR-0005 left two high `domutils` advisories open, because `cheerio` 1.2.0 cannot load the patched line. `pnpm audit --audit-level high` then fails in CI and in the pre-push hook.

- GHSA-42h4-gpjh-8xhf: `removeSubsets()` CPU use. Reachable through `cheerio` traversal.
- GHSA-67qx-9g9r-35qr: `getFeed()`. No code calls it.

Input HTML comes only from allowlisted, vetted UK sources. `research.yml` stops the job after 60 minutes. The worst case is one missed weekly research run.

## Decision

- Add both ids to `auditConfig.ignoreGhsas` in `pnpm-workspace.yaml`, with a dated comment.
- Every other advisory still fails the audit.
- Backlog entry 0000009 tracks the removal once `cheerio` updates.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Replace `cheerio` | Removes the advisories | Rewrites every HTML adapter. High chance of a Mac ranking regression | The human chose the accepted risk |
| Leave the audit failing | No suppression | CI and the pre-push hook stay red. No feature can merge | Blocks the roadmap |

## Affected Components

| Component | Impact |
|-----------|--------|
| backend | Two advisories accepted. No code change |

## Consequences

**Positive:**
- CI and the pre-push hook pass. The roadmap goes on.

**Negative:**
- A hostile source page could slow one research run until its timeout.

**Risks:**
- The ignore entry outlives its reason. Backlog entry 0000009 and the dated comment guard against it.

## Related ADRs

- 0005 - extends
