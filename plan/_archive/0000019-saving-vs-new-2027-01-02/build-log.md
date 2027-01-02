---
title: "Build Log - 0000019-saving-vs-new"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000019-saving-vs-new

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000019-saving-vs-new` |
| Pipeline start | `2027-01-02T15:52:25Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2027-01-02T15:52:25Z` |
| End | `2027-01-02T15:53:11Z` |
| Wall clock | `0` |
| Wall clock (s) | `46` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Design confirmed: agent (2027-01-02T15:53:10Z)
- Complete: P0 (2027-01-02T15:53:11Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2027-01-02T15:53:11Z` |
| End | `2027-01-02T15:53:44Z` |
| Wall clock | `0` |
| Wall clock (s) | `33` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2027-01-02T15:53:44Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2027-01-02T15:53:44Z` |
| End | `2027-01-02T16:02:22Z` |
| Wall clock | `8` |
| Wall clock (s) | `518` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |

- In progress: REQ-001 test-writer (2027-01-02T15:53:58Z)
- RED: REQ-001 (2027-01-02T15:54:00Z): saving.test.ts cannot import saving.js
- GREEN: REQ-001 (2027-01-02T15:54:33Z)
- Done: REQ-001 (code, primary, low, 2027-01-02T15:54:33Z): newPriceIndex and savingFor, with RankingRow.rrpGbp for refurbished rows. astro check passes

- In progress: REQ-002 test-writer (2027-01-02T15:54:57Z)
- RED: REQ-002 (2027-01-02T15:55:10Z): the compare test finds no Against new row, and the saving e2e test finds no saving text
- GREEN: REQ-002 (2027-01-02T15:57:49Z)
- Done: REQ-002 (code, primary, low, 2027-01-02T15:57:49Z): an Against new line in the details row and the listing page, and an Against new compare row. The real build shows a saving on 20 listing pages

Tests run: 59 e2e tests and 78 web unit tests passed (2027-01-02T15:57:49Z)

Observation: /find/ reads 74,821 B with gzip -9, against 62,042 B before 0000008. rrpGbp adds about 300 B. The rest comes from 0000008: a fourth profile's figures and 261 ranked rows instead of 240. Lighthouse /find/ median stays 0.95 over 5 runs (2027-01-02T15:57:49Z)

- In progress: U3 living docs (2027-01-02T15:58:11Z)
- RED: U3 (2027-01-02T15:58:11Z): the README and frontend spec name no saving against new (0 mentions)
- GREEN: U3 (2027-01-02T15:58:12Z): the README and frontend spec name the saving (3 mentions)
- Done: U3 (docs, primary, low, 2027-01-02T15:58:12Z): ADR-0023, decisions index, frontend spec, README, and component.yml 0.13.0
- Complete: P2 (2027-01-02T16:02:22Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2027-01-02T16:02:22Z` |
| End | `2027-01-02T16:03:18Z` |
| Wall clock | `0` |
| Wall clock (s) | `56` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P3 (2027-01-02T16:03:18Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2027-01-02T16:03:18Z` |
| End | `2027-01-02T16:35:12Z` |
| Wall clock | `31` |
| Wall clock (s) | `1914` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 0 (2027-01-02T16:03:20Z)
- Complete: P4 (2027-01-02T16:03:20Z)

---


Rework: PR 28 Site checks failed. Lighthouse performance read 0.78 against the 0.9 budget. The find island props hold 543 KB, since 0000008 added a fourth profile. The fix packs each row's figures into one string (ADR-0024) (2027-01-02T16:13:40Z)
- RED: REWORK-1 (2027-01-02T16:13:54Z): ranking-wire.test.ts finds no encodeRankingData
- GREEN: REWORK-1 (2027-01-02T16:16:26Z): the wire format round-trips, and /find/ reads 61,848 B with gzip -9 and 697,464 B raw
- P4 closed: 2027-01-02T16:35:12Z

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `42` |
| Total wall clock (s) | `2567` |
| Total agents spawned | `0` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `0` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `0` |
| Phases skipped | `none` |
- CI duration: 23s (run 53324492232, 2027-01-02T16:36:04Z)
- Merged: PR #28 (2027-01-02T16:35:12Z)
