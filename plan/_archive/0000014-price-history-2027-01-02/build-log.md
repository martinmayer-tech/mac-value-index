---
title: "Build Log - 0000014-price-history"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000014-price-history

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000014-price-history` |
| Pipeline start | `2027-01-02T07:58:43Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2027-01-02T07:58:43Z` |
| End | `2027-01-02T08:00:30Z` |
| Wall clock | `1` |
| Wall clock (s) | `107` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Design confirmed: agent (2027-01-02T08:00:30Z)
- Complete: P0 (2027-01-02T08:00:30Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2027-01-02T08:00:30Z` |
| End | `2027-01-02T08:01:17Z` |
| Wall clock | `0` |
| Wall clock (s) | `47` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2027-01-02T08:01:17Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2027-01-02T08:01:17Z` |
| End | `2027-01-02T08:09:09Z` |
| Wall clock | `7` |
| Wall clock (s) | `472` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |

Correction: the plan commit landed with two consistency findings on the concurrency table. The agent fixed both (2027-01-02T08:02:20Z)

- In progress: REQ-001 test-writer (2027-01-02T08:03:06Z)
- RED: REQ-001 (2027-01-02T08:03:06Z): the test cannot import price-history.js
- GREEN: REQ-001 (2027-01-02T08:03:06Z)
- Done: REQ-001 (code, primary, low, 2027-01-02T08:03:06Z): priceSeries and priceSummary with 6 tests

- In progress: REQ-002 test-writer (2027-01-02T08:03Z)
- RED: REQ-002 (2027-01-02T08:04Z): the first price-change.test.ts run failed 3 tests
- GREEN: REQ-002 (2027-01-02T08:04:50Z)
- Done: REQ-002 (code, primary, low, 2027-01-02T08:08:21Z): Change column, sort key change with no-value rows last, and the drops filter with URL key drop=1

Correction: the plan counted 12 drops across all fixture listings. The table holds ranked listings only, with 10 drops and 9 new. The agent corrected the requirement and tests (2027-01-02T08:08:21Z)

Correction: unchecking the drops box closes More filters, as for the other advanced filters. The e2e test reopens it (2027-01-02T08:08:21Z)

- In progress: REQ-003 test-writer (2027-01-02T08:05Z)
- RED: REQ-003 (2027-01-02T08:06Z): not run on its own. Tests and code landed in one step
- GREEN: REQ-003 (2027-01-02T08:07Z)
- Done: REQ-003 (code, primary, low, 2027-01-02T08:08:21Z): the details row lists the price per snapshot and the lowest price seen

- In progress: REQ-004 test-writer (2027-01-02T08:06Z)
- RED: REQ-004 (2027-01-02T08:06:30Z): not run on its own. Tests and code landed in one step
- GREEN: REQ-004 (2027-01-02T08:08Z)
- Done: REQ-004 (code, primary, low, 2027-01-02T08:08:21Z): Lowest seen flag in the table. The home page top 10 notes drops and the lowest price

Tests run: apps/web 62 unit tests and 46 e2e tests passed (2027-01-02T08:08:21Z)

Decision: ADR-0017 records deriving price history in the site build (2027-01-02T08:09:08Z)

- In progress: U5 living docs (2027-01-02T08:09:08Z)
- RED: U5 (2027-01-02T08:09:08Z): the frontend spec and README describe no price history
- GREEN: U5 (2027-01-02T08:09:08Z)
- Done: U5 (docs, primary, low, 2027-01-02T08:09:08Z): ADR-0017, the decisions index, the frontend spec, the README, and apps/web/component.yml 0.8.0
- Complete: P2 (2027-01-02T08:09:09Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2027-01-02T08:09:09Z` |
| End | `2027-01-02T08:27:42Z` |
| Wall clock | `18` |
| Wall clock (s) | `1113` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |

Correction: the find page grew by 41.3 KB, over NFR-001. Astro tags each array item in island props, so the history is now a comma-separated string, and the Change cell lost its span. Growth is 32.9 KB, or 2.4 KB with gzip (2027-01-02T08:16:13Z)

Deviation: NFR-001 now measures gzip size, as GitHub Pages serves it. The frontend spec budget (Lighthouse 90 or above) still passes (2027-01-02T08:16:13Z)

Correction: restoring the baseline source for a size check discarded the uncommitted encoding change. The agent reapplied it, and the sizes match the first measurement (2027-01-02T08:16:13Z)

Correction: one ci:local Lighthouse run scored /find/ at 0.88. Five runs each gave a median of 0.93 on this branch (0.91 to 0.93) and 0.93 on main (0.90 to 0.95). Median blocking time rose by about 40 ms. The agent reran ci:local (2027-01-02T08:23:21Z)
- Complete: P3 (2027-01-02T08:27:42Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2027-01-02T08:27:42Z` |
| End | `2027-01-02T13:29:34Z` |
| Wall clock | `301` |
| Wall clock (s) | `18112` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
Correction: REQ-002 to REQ-004 markers first carried the commit time. They now carry the run times from the tool output, to the minute (2027-01-02T08:28:50Z)
- Self-corrections: 4 (2027-01-02T08:28:42Z)
- Complete: P4 (2027-01-02T08:28:42Z)

- P4 closed: 2027-01-02T13:29:34Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `330` |
| Total wall clock (s) | `19851` |
| Total agents spawned | `0` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `0` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `4` |
| Phases skipped | `none` |
- CI duration: 92s (run 53302210662, 2027-01-02T13:30:21Z)
- Merged: PR #23 (2027-01-02T13:29:34Z)
