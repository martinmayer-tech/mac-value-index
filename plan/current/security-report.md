---
title: "Security Report - device-model-contract"
summary: "Security review of the device model change and the dependency audit."
status: "active"
version: "0.1.0"
---
# Security Report - device-model-contract

**Feature:** 0000001-device-model-contract

## Summary

The feature code adds two enum fields and adds no input path, network host, secret, or file access. The dependency audit fails on `main` and on this branch. Three high advisories reach the backend through `cheerio` 1.2.0. A `parse5` override mitigates one. The human accepted the two `domutils` advisories, because the only patched line breaks `cheerio`.

Overall risk rating: **low**. The human accepted the two `domutils` advisories on 2026-12-26 (ADR-0006). The feature code alone rates low.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | dependency | backend | GHSA-42h4-gpjh-8xhf: `domutils` 3.2.2 `removeSubsets()` uses excessive CPU on deeply nested or wide documents. `cheerio` traversal reaches it (`cheerio/dist/esm/api/traversing.js`). Input is HTML from four allowlisted UK sources, parsed in CI with a 60-minute job timeout. | Accepted by the human (ADR-0006). Audit ignore entry until `cheerio` ships on `domutils` 4. Backlog 0000009 | accepted |
| S-002 | high | dependency | backend | GHSA-67qx-9g9r-35qr: `domutils` `getFeed()` multiplies media objects. No backend or `cheerio` code calls `getFeed()` | Accepted by the human (ADR-0006). The code path is unreachable | accepted |
| S-003 | high | dependency | backend | GHSA-wp8c-jm64-5g84: `parse5` below 8.1.1, denial of service through low-surrogate pairing | Override to `^8.1.1` in `pnpm-workspace.yaml` (ADR-0005) | mitigated |
| S-004 | informational | injection | contracts | `deviceClass` and `os` are closed zod enums at `packages/contracts/src/common.ts`. An unknown value fails validation | none | mitigated |
| S-005 | informational | data-exposure | backend | Results gain two public fields. No personal data | none | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| domutils | 3.2.2 | GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr | high | accept-risk or replace (human) |
| parse5 | 8.1.1 | none after the override | high before | upgrade (done) |
| css-what | 6.x | three moderate advisories | medium | upgrade when `cheerio-select` allows |
| minimatch | 9.x, 11.x | moderate and low advisories through ESLint | medium | none at `--audit-level high` |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| CPU exhaustion while parsing a source page | A source site serves a deeply nested page | backend | low | low | Four vetted sources. `research.yml` job timeout of 60 minutes. No user-supplied HTML | No in-process parse limit |
| Malformed device fields in a snapshot | A hand-edited snapshot holds an unknown class | contracts | low | low | Strict zod enums, `pnpm backend validate` in CI | none |

## Recommendations

1. The human decides S-001 and S-002: accept the risk with an `auditConfig.ignoreGhsas` entry, or fund a `cheerio` replacement.
2. Re-check `cheerio` releases each research run. Drop the override and any ignore entry once it depends on `domutils` 4.1.0 or later.

## Risk register cross-check

- R-001 (results key changes): mitigated. Regenerated results commit in this PR.
- R-002 (listing id drift): mitigated. `collect.test.ts` pins id `074d47a17dea0a77`.
- R-003 (web fixtures): mitigated. Schema defaults fill the fields. `pnpm typecheck` passes.
