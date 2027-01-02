---
title: "Security Report - price-history"
summary: "Security review of the price history library, the find island changes, and the drops URL key."
status: "active"
version: "0.1.0"
---
# Security Report - price-history

**Feature:** 0000014-price-history

## Summary

The run changes how the static site reads committed results. It adds no dependency, host, secret, or network call.

Overall risk rating: **low**. The two `domutils` advisories from ADR-0006 still apply.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | dependency | backend | GHSA-42h4-gpjh-8xhf: `domutils` through `cheerio` | Accepted by the human (ADR-0006). Backlog 0000009 | accepted |
| S-002 | high | dependency | backend | GHSA-67qx-9g9r-35qr: `domutils` `getFeed()`. No caller | Accepted by the human (ADR-0006) | accepted |
| S-003 | informational | input | web | The URL key `drop` comes from the reader. The decoder accepts `1` only, and only when history exists | none | mitigated |
| S-004 | informational | input | web | `decodePriceHistory` reads a string the build wrote, not reader input | none | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| domutils | 3.2.2 | GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr | high | none (accepted, ADR-0006) |
