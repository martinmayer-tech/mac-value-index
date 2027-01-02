---
title: "Security Report - fresh-data"
summary: "Security review of the workflow message, the footer date, the new snapshots, and two dependency overrides."
status: "active"
version: "0.1.0"
---
# Security Report - fresh-data

**Feature:** 0000013-fresh-data

## Summary

The run changes one workflow step, the site footer, and committed data. It adds two overrides that fix new high advisories. It adds no host, secret, or token permission.

Overall risk rating: **low**. The two `domutils` advisories from ADR-0006 still apply.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | dependency | backend | GHSA-42h4-gpjh-8xhf: `domutils` through `cheerio` | Accepted by the human (ADR-0006). Backlog 0000009 | accepted |
| S-002 | high | dependency | backend | GHSA-67qx-9g9r-35qr: `domutils` `getFeed()`. No caller | Accepted by the human (ADR-0006) | accepted |
| S-003 | high | dependency | web | GHSA-rx28-c24h-x234, GHSA-w7p6-25gg-jppr: `ws` 8.23.0 through `@lhci/cli` | Override to `ws` 8.23.4 | fixed |
| S-004 | high | dependency | root | GHSA-2xrw-5p2q-h55j: `js-yaml` 4.3.2 through `@commitlint/cli` | Override to `js-yaml` 4.4.1 | fixed |
| S-005 | informational | injection | workflow | The error line holds `$DATE` and the repository name. Both come from the workflow, not from a reader | none | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| domutils | 3.2.2 | GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr | high | none (accepted, ADR-0006) |
| ws | 8.23.4 | none | none | none |
| js-yaml | 4.4.1, 5.5.0 | none | none | none |
