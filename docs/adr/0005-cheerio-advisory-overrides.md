---
title: "ADR 0005: Override parse5 for a cheerio advisory, hold domutils"
summary: "parse5 moves to 8.1.1 through a pnpm override. domutils 4 breaks cheerio, so its two advisories stay open for the human to decide."
status: "accepted"
component: "backend"
version: "0.1.0"
---
# ADR-0005 - Override parse5 for a cheerio advisory, hold domutils

**Feature:** 0000001-device-model-contract
**Component:** backend
**Decided by:** agent
**File:** `docs/adr/0005-cheerio-advisory-overrides.md`
**Date:** 2026-12-25T20:39:50Z

## Context

`pnpm audit --audit-level high` fails on `main` and on this branch. Three high advisories reach the backend through `cheerio` 1.2.0, the latest release:

- GHSA-wp8c-jm64-5g84, `parse5` below 8.1.1. Patched in 8.1.1.
- GHSA-42h4-gpjh-8xhf, `domutils` `removeSubsets()` CPU use. Patched in 4.1.0.
- GHSA-67qx-9g9r-35qr, `domutils` `getFeed()`. Patched in 4.1.0.

## Decision

- Override `parse5` to `^8.1.1` in `pnpm-workspace.yaml`, the repo's existing pattern. All 270 tests pass.
- Do not override `domutils`. Version 4 removes the API that `css-select` 5 uses, so 22 tests fail. The full `domutils` 4, `domhandler` 6, and `css-select` 7 set breaks `cheerio-select`.
- Do not suppress the two `domutils` advisories. That choice belongs to the human.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Override `domutils` to 4.1.2 | Clears the audit | 22 adapter and chip tests fail | Breaks every HTML source |
| Override the whole `domutils` 4 tree | Clears the audit | `cheerio-select` fails to load | Breaks every HTML source |
| Ignore the two GHSAs in `auditConfig` | CI goes green | Suppresses a security check | Needs human approval |
| Replace `cheerio` | Removes the tree | A rewrite of every adapter | Out of scope for this feature |

## Affected Components

| Component | Impact |
|-----------|--------|
| backend | `parse5` 8.1.1 in the lockfile |

## Consequences

**Positive:**
- One high advisory closes with no code change.

**Negative:**
- Two high advisories stay open until `cheerio` ships a release on `domutils` 4.

**Risks:**
- `parse5` 8 changes parse output in a way the recorded responses miss. The recorded-response tests cover every adapter.
