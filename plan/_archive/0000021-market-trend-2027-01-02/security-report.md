---
title: "Security Report - market-trend"
summary: "Security review of the market trend page."
status: "active"
version: "0.1.0"
---
# Security Report - market-trend

**Feature:** 0000021-market-trend

## Summary

The run adds a build-time page from published results. It adds no dependency, host, secret, input, script, or network call.

Overall risk rating: **low**. The two `domutils` advisories from ADR-0006 still apply.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | dependency | backend | GHSA-42h4-gpjh-8xhf: `domutils` through `cheerio` | Accepted by the human (ADR-0006). Backlog 0000009 | accepted |
| S-002 | high | dependency | backend | GHSA-67qx-9g9r-35qr: `domutils` `getFeed()`. No caller | Accepted by the human (ADR-0006) | accepted |
| S-003 | informational | injection | web | The chart SVG enters the page as raw HTML. `escapeXml` escapes every text node, and form factors come from a closed enum | none | mitigated |
| S-004 | informational | integrity | web | A raw median would mislead. The chart plots the like-for-like index (ADR-0026) | none | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| domutils | 3.2.2 | GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr | high | none (accepted, ADR-0006) |
