---
title: "Security Report - pc-listing-model"
summary: "Security review of the PC hardware fields, PC scoring, and the site guard."
status: "active"
version: "0.1.0"
---
# Security Report - pc-listing-model

**Feature:** 0000011-pc-listing-model

## Summary

The feature adds schema fields and reads one more committed file at score time. It adds no dependency, host, secret, or network call. The site stays static.

Overall risk rating: **low**. The two `domutils` advisories from ADR-0006 still apply.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | dependency | backend | GHSA-42h4-gpjh-8xhf: `domutils` through `cheerio`. No new caller | Accepted by the human (ADR-0006). Backlog 0000009 | accepted |
| S-002 | high | dependency | backend | GHSA-67qx-9g9r-35qr: `domutils` `getFeed()`. No caller | Accepted by the human (ADR-0006) | accepted |
| S-003 | informational | injection | backend | Part names reach `report.md` and `ranking.csv`. The existing cell escaping and Markdown table escaping handle them | none | mitigated |
| S-004 | informational | integrity | backend | An unknown part id stops `score` and fails `validate`, so no listing scores on a missing record | none | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| domutils | 3.2.2 | GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr | high | none (accepted, ADR-0006) |
| none added | none | none | none | none |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| PC row shown with Mac fields | A PC snapshot reaches the site | web | low | medium | The loader and the content schema refuse PC rows | none |
| Mac results change unseen | A new key on Mac rows | backend | low | high | Optional fields. The CI determinism step | none |
