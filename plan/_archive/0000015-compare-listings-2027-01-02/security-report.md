---
title: "Security Report - compare-listings"
summary: "Security review of the compare state, the cmp URL key, and the compare panel."
status: "active"
version: "0.1.0"
---
# Security Report - compare-listings

**Feature:** 0000015-compare-listings

## Summary

The run adds a panel to the find island and one URL key. It adds no dependency, host, secret, or network call.

Overall risk rating: **low**. The two `domutils` advisories from ADR-0006 still apply.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | dependency | backend | GHSA-42h4-gpjh-8xhf: `domutils` through `cheerio` | Accepted by the human (ADR-0006). Backlog 0000009 | accepted |
| S-002 | high | dependency | backend | GHSA-67qx-9g9r-35qr: `domutils` `getFeed()`. No caller | Accepted by the human (ADR-0006) | accepted |
| S-003 | informational | input | web | `cmp` comes from the reader. The decoder keeps known listing ids only, at most 4 | none | mitigated |
| S-004 | informational | injection | web | Panel text renders through Preact text nodes, which escape it | none | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| domutils | 3.2.2 | GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr | high | none (accepted, ADR-0006) |
