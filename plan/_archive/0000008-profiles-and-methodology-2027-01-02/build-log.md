---
title: "Build Log - 0000008-profiles-and-methodology"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000008-profiles-and-methodology

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000008-profiles-and-methodology` |
| Pipeline start | `2027-01-02T15:28:04Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2027-01-02T15:28:04Z` |
| End | `2027-01-02T15:29:04Z` |
| Wall clock | `1` |
| Wall clock (s) | `60` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Design confirmed: agent (2027-01-02T15:29:04Z)
- Complete: P0 (2027-01-02T15:29:04Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2027-01-02T15:29:04Z` |
| End | `2027-01-02T15:30:06Z` |
| Wall clock | `1` |
| Wall clock (s) | `62` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2027-01-02T15:30:06Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2027-01-02T15:30:06Z` |
| End | `2027-01-02T15:37:59Z` |
| Wall clock | `7` |
| Wall clock (s) | `473` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |

- In progress: REQ-001 test-writer (2027-01-02T15:30:29Z)
- RED: REQ-001 (2027-01-02T15:30:30Z): profiles.test.ts fails with no homelab profile and 3 profiles in the latest results
- GREEN: REQ-001 (2027-01-02T15:31:49Z)
- Done: REQ-001 (code, primary, low, 2027-01-02T15:31:49Z): profiles/homelab.yaml, and the 2027-01-02 results re-scored. Homelab ranks 261 listings. The 3 existing profiles keep every score, rank, and pick. Only the cross-profile stability text and isStable flags change, from 4 stable listings to 3

Correction: mac-regression.test.ts rebuilt 2026-12-06 with every profile, so a new profile failed it. It now rebuilds with the baseline's profiles, as the north star limit reads (2027-01-02T15:31:49Z)

- In progress: REQ-002 test-writer (2027-01-02T15:32:06Z)
- RED: REQ-002 (2027-01-02T15:32:16Z): the 2 methodology e2e tests fail with no cross-platform section and Mac-only copy
- GREEN: REQ-002 (2027-01-02T15:33:30Z)
- Done: REQ-002 (code, primary, low, 2027-01-02T15:33:30Z): a Comparing Macs and PCs section with the classes shown, and intro and home copy that name PCs. The real build lists Homelab on the find page

Tests run: 58 e2e tests passed (2027-01-02T15:33:30Z)

- In progress: U3 living docs (2027-01-02T15:33:35Z)
- RED: U3 (2027-01-02T15:33:35Z): the README and frontend spec name no homelab profile (0 mentions)
- GREEN: U3 (2027-01-02T15:34:06Z): the README and frontend spec name the homelab profile (2 mentions)
- Done: U3 (docs, primary, low, 2027-01-02T15:34:06Z): ADR-0021, decisions index, backend and frontend specs, README, and both component.yml files at 0.12.0
- Complete: P2 (2027-01-02T15:37:59Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2027-01-02T15:37:59Z` |
| End | `2027-01-02T15:38:54Z` |
| Wall clock | `0` |
| Wall clock (s) | `55` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P3 (2027-01-02T15:38:54Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2027-01-02T15:38:54Z` |
| End | `2027-01-02T15:48:42Z` |
| Wall clock | `9` |
| Wall clock (s) | `588` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 1 (2027-01-02T15:38:56Z)
- Complete: P4 (2027-01-02T15:38:56Z)

- P4 closed: 2027-01-02T15:48:42Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `20` |
| Total wall clock (s) | `1238` |
| Total agents spawned | `0` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `0` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `1` |
| Phases skipped | `none` |
- CI duration: 23s (run 53318953493, 2027-01-02T15:49:40Z)
- Merged: PR #27 (2027-01-02T15:48:42Z)
