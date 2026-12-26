---
title: "Security Report - site-class-filter"
summary: "Security review of the site view, the class threshold, and the class and OS filters."
status: "active"
version: "0.1.0"
---
# Security Report - site-class-filter

**Feature:** 0000004-site-class-filter

## Summary

The feature changes how the static site reads committed results. It adds no dependency, host, secret, or network call. The island makes no request beyond its own origin, as the e2e suite checks.

Overall risk rating: **low**. The two `domutils` advisories from ADR-0006 still apply.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | dependency | backend | GHSA-42h4-gpjh-8xhf: `domutils` through `cheerio`. No new caller | Accepted by the human (ADR-0006). Backlog 0000009 | accepted |
| S-002 | high | dependency | backend | GHSA-67qx-9g9r-35qr: `domutils` `getFeed()`. No caller | Accepted by the human (ADR-0006) | accepted |
| S-003 | informational | input | web | The URL keys `class` and `os` come from the reader. The decoder accepts known enum values only and drops the rest | none | mitigated |
| S-004 | informational | injection | web | PC part names render through Astro and Preact text nodes, which escape them | none | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| domutils | 3.2.2 | GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr | high | none (accepted, ADR-0006) |
| none added | none | none | none | none |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Thin class misleads readers | A snapshot with few PC rows | web | medium | medium | The 20-listing threshold (ADR-0015) | none |
| Crafted URL breaks the island | Unknown `class` or `os` value | web | low | low | Enum check in `decodeViewState` | none |
