---
title: "Backlog Entry: 0000009 - Drop the domutils audit ignore"
summary: "Remove the two accepted domutils advisories once cheerio depends on domutils 4.1.0 or later."
status: "open"
priority: "high"
theme: "dependencies"
---
# Backlog Entry: 0000009 - Drop the domutils audit ignore

**Source feature:** 0000001-device-model-contract

**Source phase:** P3

**Deferral source:** tech debt

**Date filed:** 2026-12-26

---

## Problem

`pnpm-workspace.yaml` ignores GHSA-42h4-gpjh-8xhf and GHSA-67qx-9g9r-35qr (ADR-0006). The ignore must end once `cheerio` ships a release on `domutils` 4.1.0 or later.

## Suggested Action

At each discovery, run `npm view cheerio dependencies.domutils`. Once it allows 4.1.0, upgrade `cheerio`, remove both ids and the `parse5` override, and run the full suite.

## Why Deferred

No `cheerio` release exists yet. The human accepted the risk until then.
