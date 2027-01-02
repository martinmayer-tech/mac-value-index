---
title: "Security Report - watchlist"
summary: "Security review of the watchlist."
status: "active"
version: "0.1.0"
---
# Security Report - watchlist

**Feature:** 0000020-watchlist

## Summary

The island reads and writes one local storage key. It adds no dependency, host, secret, or network call.

Overall risk rating: **low**. The two `domutils` advisories from ADR-0006 still apply.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | dependency | backend | GHSA-42h4-gpjh-8xhf: `domutils` through `cheerio` | Accepted by the human (ADR-0006). Backlog 0000009 | accepted |
| S-002 | high | dependency | backend | GHSA-67qx-9g9r-35qr: `domutils` `getFeed()`. No caller | Accepted by the human (ADR-0006) | accepted |
| S-003 | informational | input | web | Stored text can hold anything. `parseWatchlist` keeps 16-character hex ids only and never renders the raw text | none | mitigated |
| S-004 | informational | privacy | web | The list never leaves the browser or enters the URL | none | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| domutils | 3.2.2 | GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr | high | none (accepted, ADR-0006) |
