---
title: "ADR 0004: Pack files stay outside the repo lint and format checks"
summary: "ESLint and Prettier skip the RAVINTIO pack and its plan records. The pack runs its own checks on them."
status: "proposed"
component: "contracts"
version: "0.1.0"
---
# ADR-0004 - Pack files stay outside the repo lint and format checks

**Feature:** 0000001-device-model-contract
**Component:** config
**Decided by:** agent
**File:** `docs/adr/0004-pack-files-outside-repo-lint.md`
**Date:** 2026-12-25T20:34:03Z

## Context

This branch is the first to carry the RAVINTIO pack to `main`. `pnpm check` runs ESLint and Prettier over the whole repo. The pack scripts and plan records break the repo rules in hundreds of places. The pack has its own hooks and tests for those files.

## Decision

- ESLint ignores `ravintio-north-star/**` and `.claude/**`.
- Prettier ignores `ravintio-north-star/`, `.claude/`, `plan/`, `docs/manifest/`, `docs/adr/`, `CLAUDE.md`, and `.github/workflows/ravintio.yml`.
- Component manifests and data contracts beside the code stay inside Prettier, so the agent formats them.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Reformat and lint-fix every pack file | One rule set for the repo | Rewrites vendored pack code. The next pack update undoes it | Changes code the repo does not own |
| Keep the pack off `main` | No config change | The pipeline needs the pack on `main` to run each feature | Blocks the roadmap |

## Affected Components

| Component | Impact |
|-----------|--------|
| config | Two ignore lists grow |

## Consequences

**Positive:**
- `pnpm check` covers only repo-owned code.

**Negative:**
- A style slip in a plan record no longer fails CI. The pack prose check still runs on commit.

**Risks:**
- A repo file placed under an ignored path escapes lint. Only pack and plan records live there.
