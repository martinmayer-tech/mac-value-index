---
title: "Security Report - cross-platform-benchmarks"
summary: "Security review of the PC parts parser, command, and data files."
status: "active"
version: "0.1.0"
---
# Security Report - cross-platform-benchmarks

**Feature:** 0000002-cross-platform-benchmarks

## Summary

The feature adds a parser for public Notebookcheck pages and a CLI command. It adds no dependency, no network host, no secret, and no user input path. The parser treats page HTML as untrusted. `cheerio` parses it, `JSON.parse` sits in a `try` block, and zod validates every value.

Overall risk rating: **low**. The two `domutils` advisories from ADR-0006 still apply, and this feature adds one more caller of `cheerio`.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | dependency | backend | GHSA-42h4-gpjh-8xhf: `domutils` `removeSubsets()` CPU use through `cheerio`. The parts parser adds Notebookcheck pages as input. That host already feeds `pnpm backend chips` | Accepted by the human (ADR-0006). Backlog 0000009 | accepted |
| S-002 | high | dependency | backend | GHSA-67qx-9g9r-35qr: `domutils` `getFeed()`. No caller | Accepted by the human (ADR-0006) | accepted |
| S-003 | informational | injection | backend | `apps/backend/src/parts/notebookcheck-blocks.ts:61` parses page JSON in a `try` block, then validates it with zod. A malformed block is skipped | none | mitigated |
| S-004 | informational | injection | contracts | `notebookcheckUrlSchema` limits wanted URLs to `https://www.notebookcheck.net/`, so the command cannot fetch another host | none | mitigated |
| S-005 | informational | data-exposure | backend | `data/pc-parts.json` holds public benchmark averages and source URLs. No personal data | none | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| domutils | 3.2.2 | GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr | high | none (accepted, ADR-0006) |
| none added | none | none | none | none |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Fetch from an attacker host | A wanted-list URL on another host | backend | low | medium | URL schema allows Notebookcheck only. Wanted list changes go through a PR | none |
| Wrong score published | Markup change mislabels a block | backend | low | medium | Heading regex for Geekbench 6 only. Each entry stores its heading. Tests on recorded pages | none |
| CPU exhaustion while parsing | Deeply nested page | backend | low | low | One vetted host. Job timeout | No in-process parse limit |
