---
title: "Requirement: REQ-001 - pc-parts-schema"
summary: "Validated schemas for the PC parts table and the wanted list."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - pc-parts-schema

**Feature:** 0000002-cross-platform-benchmarks
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I store PC CPU and GPU scores in a validated file, so that PC listings can point at them.

## Functional Requirements
- `pcPartsWantedSchema` reads `data/pc-parts-wanted.yaml`: `schemaVersion`, then `cpus` and `gpus` as lists of `{id, url}`. Each `url` is an `https://www.notebookcheck.net/` page.
- `pcPartsFileSchema` holds `schemaVersion`, `geekbenchVersion`, `retrievedDate`, `cpus`, and `gpus`.
- A CPU entry holds `id`, `name`, `singleCore`, `multiCore`, `benchmark`, `sourceUrl`, `retrievedDate`, and `note`. Scores are positive integers or null.
- A GPU entry holds `id`, `name`, `openCl`, `benchmark`, `sourceUrl`, `retrievedDate`, and `note`.
- Ids are slugs and unique within each list.

## Acceptance Criteria
- [ ] AC-1: A valid file parses
  - Given a parts file with one CPU and one GPU
  - When `pcPartsFileSchema` parses it
  - Then it succeeds
- [ ] AC-2: Duplicate ids fail
  - Given two CPUs with the same id
  - When `pcPartsFileSchema` parses the file
  - Then it fails with a duplicate id issue at path `cpus`
- [ ] AC-3: Empty lists parse
  - Given a wanted list with empty `cpus` and `gpus`
  - When `pcPartsWantedSchema` parses it
  - Then it succeeds with two empty arrays

## Dependencies
- None
