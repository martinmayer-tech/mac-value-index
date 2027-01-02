---
title: "Security Report - configuration-pages"
summary: "Security review of the listing pages and the build-time price chart."
status: "active"
version: "0.1.0"
---
# Security Report - configuration-pages

**Feature:** 0000016-configuration-pages

## Summary

The run adds static pages and an SVG string renderer. It adds no dependency, host, secret, input, or network call.

Overall risk rating: **low**. The two `domutils` advisories from ADR-0006 still apply.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | dependency | backend | GHSA-42h4-gpjh-8xhf: `domutils` through `cheerio` | Accepted by the human (ADR-0006). Backlog 0000009 | accepted |
| S-002 | high | dependency | backend | GHSA-67qx-9g9r-35qr: `domutils` `getFeed()`. No caller | Accepted by the human (ADR-0006) | accepted |
| S-003 | informational | injection | web | The SVG string holds dates and formatted prices only. Both come from validated results | none | mitigated |
| S-004 | informational | input | web | The page path uses the listing id, a 16-character hex hash from the backend | none | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| domutils | 3.2.2 | GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr | high | none (accepted, ADR-0006) |
