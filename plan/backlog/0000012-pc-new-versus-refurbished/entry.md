---
title: "Backlog Entry: 0000012 - Compare new and refurbished PCs"
summary: "Extend the new-versus-refurbished section to PC listings, grouped by model, CPU, GPU, RAM, and SSD."
status: "open"
priority: "low"
theme: "scoring"
---
# Backlog Entry: 0000012 - Compare new and refurbished PCs

**Source feature:** 0000011-pc-listing-model

**Source phase:** P1

**Deferral source:** scope

**Date filed:** 2026-12-26

---

## Problem

`compareNewWithRefurbished` covers Mac listings only. `newVersusRefurbishedSchema` requires a `chipId` and a chip label.

## Suggested Action

Once a PC source ships refurbished listings, group PCs by model, `cpuId`, `gpuId`, RAM, and SSD. Make `chipId` optional in the comparison and add a hardware label.

## Why Deferred

No source collects PC listings yet, so no comparison could be tested on real data.
