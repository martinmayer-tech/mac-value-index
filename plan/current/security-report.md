---
title: "Security Report - price-drop-feed"
summary: "Security review of the Atom feed and the JSON file."
status: "active"
version: "0.1.0"
---
# Security Report - price-drop-feed

**Feature:** 0000017-price-drop-feed

## Summary

The run adds 2 static files built from validated results. It adds no dependency, host, secret, input, or network call.

Overall risk rating: **low**. The two `domutils` advisories from ADR-0006 still apply.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | dependency | backend | GHSA-42h4-gpjh-8xhf: `domutils` through `cheerio` | Accepted by the human (ADR-0006). Backlog 0000009 | accepted |
| S-002 | high | dependency | backend | GHSA-67qx-9g9r-35qr: `domutils` `getFeed()`. No caller | Accepted by the human (ADR-0006) | accepted |
| S-003 | informational | injection | web | Seller and model text enter the XML. `escapeXml` escapes each text node and attribute, and a test parses hostile text | none | mitigated |
| S-004 | informational | injection | web | `JSON.stringify` writes the JSON file, which escapes every string | none | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| domutils | 3.2.2 | GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr | high | none (accepted, ADR-0006) |
