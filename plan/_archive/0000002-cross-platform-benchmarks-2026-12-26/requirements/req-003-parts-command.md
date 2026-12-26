---
title: "Requirement: REQ-003 - parts-command"
summary: "pnpm backend parts writes data/pc-parts.json from the wanted list."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-003 - parts-command

**Feature:** 0000002-cross-platform-benchmarks
**Source:** US-002
**Priority:** must-have

## User Story

As a maintainer, I rebuild the parts table from Notebookcheck with one command, so that scores stay current and sourced.

## Functional Requirements
- `pnpm backend parts [--date <YYYY-MM-DD>]` reads `data/pc-parts-wanted.yaml`, fetches each page, and writes `data/pc-parts.json`.
- Entries keep the wanted-list order. The output is deterministic for the same pages.
- A failed page gives a warning, and its entry holds null scores and a note.
- `pnpm backend validate` checks both files when they exist.
- Mac rankings stay identical.

## Acceptance Criteria
- [ ] AC-1: Command writes a valid file
  - Given a wanted list and recorded pages
  - When the `parts` command runs
  - Then `data/pc-parts.json` parses with `pcPartsFileSchema`, in wanted-list order
- [ ] AC-2: Failed page
  - Given a wanted page that returns HTTP 404
  - When the command runs
  - Then it warns, and that entry has null scores and a note naming the status
- [ ] AC-3: Mac rankings hold
  - Given the committed results
  - When the determinism check runs
  - Then `results/` shows no diff

## Dependencies
- REQ-001, REQ-002
