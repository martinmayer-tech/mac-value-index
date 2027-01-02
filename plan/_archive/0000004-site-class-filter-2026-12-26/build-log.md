---
title: "Build Log - 0000004-site-class-filter"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000004-site-class-filter

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000004-site-class-filter` |
| Pipeline start | `2026-12-26T16:44:20Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-26T16:44:20Z` |
| End | `2026-12-26T16:45:53Z` |
| Wall clock | `1` |
| Wall clock (s) | `93` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |

Adoption mode: standard-iterative (signal: `plan/_archive/0000011-pc-listing-model-2026-12-26/`).

Version: `0.5.0`. This run bumps to `0.6.0`.

Backlog pickup: none. 0000009 waits on `cheerio`, and 0000012 waits on a PC source.

P0 exchange (threshold): Q: Which listings count towards the 20? / A: Listings ranked under the default profile, per device class. Macs always show. Source: north star quality bar.

P0 exchange (hidden rows): Q: What happens to a hidden class? / A: The site leaves its rows out of every page and keeps the published ranks, so gaps can appear. A note names each hidden class and its count. The backend report and CSV keep every row. Source: north star Limit on backend calculation.

P0 exchange (winner): Q: What if the backend winner is in a hidden class? / A: The home page shows the best shown listing and says that a hidden class holds the overall winner. Source: north star Limit on figures with sources.

P0 exchange (filter): Q: How does a reader filter? / A: Device class and OS selects in the find island, offered only when the data holds more than one value. Both go in the URL. Source: north star Goal.

P0 exchange (custom weights): Q: How do PCs score under custom weights? / A: As in the backend. A PC passes a null bandwidth, and the GPU fills the share (ADR-0012). Source: ADR-0012.

Scope Lock (happy path): A snapshot with 20 or more ranked PC laptops shows them beside Macs, and the reader filters by class and OS. [source: agent]

Scope Lock (first-run path): A Mac-only snapshot renders as before, with no class or OS select. [source: agent]

Scope Lock (error path): A class with fewer than 20 ranked listings stays off the site pages, and a note says why. [source: agent]

Scope Lock (cross-session continuity): A shared URL with a class or OS filter restores the view. Older snapshots still build. [source: agent]

Scope Lock complete. All four scenario paths captured.
- Design confirmed: agent (2026-12-26T16:45:34Z)
- Complete: P0 (2026-12-26T16:45:53Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-26T16:45:53Z` |
| End | `2026-12-26T16:46:59Z` |
| Wall clock | `1` |
| Wall clock (s) | `66` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-26T16:46:59Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-26T16:46:59Z` |
| End | `2026-12-26T16:55:08Z` |
| Wall clock | `8` |
| Wall clock (s) | `489` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |

- In progress: REQ-001 test-writer (2026-12-26T16:50:58Z)
- RED: REQ-001 (2026-12-26T16:50:58Z): not run on its own. Tests and code landed in one step
- GREEN: REQ-001 (2026-12-26T16:50:58Z)
- Done: REQ-001 (code, primary, low, 2026-12-26T16:50:58Z): `siteView` gives every listing a `hardware` view. Pages, the chart, and island rows read it. `HardwareName` shows a chip or a CPU and GPU

Tests run: REQ-001: apps/web 47 passed (2026-12-26T16:50:58Z)

- In progress: REQ-002 test-writer (2026-12-26T16:50:58Z)
- RED: REQ-002 (2026-12-26T16:50:58Z): not run on its own. Tests and code landed in one step
- GREEN: REQ-002 (2026-12-26T16:50:58Z)
- Done: REQ-002 (code, primary, medium, 2026-12-26T16:50:58Z): a non-Mac class below 20 ranked listings leaves every list. Band picks and hidden winners fall back by the backend rules. `HiddenClasses` notes it on the home and find pages

Tests run: REQ-002: apps/web 47 passed (2026-12-26T16:50:58Z)

- In progress: REQ-003 test-writer (2026-12-26T16:54:27Z)
- RED: REQ-003 (2026-12-26T16:54:27Z): not run on its own. Tests and code landed in one step
- GREEN: REQ-003 (2026-12-26T16:54:27Z)
- Done: REQ-003 (code, primary, medium, 2026-12-26T16:54:27Z): rows carry device class and OS. View state reads and writes `class` and `os`. The island shows each select only when the rows hold more than one value

Tests run: REQ-003: apps/web 51 passed (2026-12-26T16:54:27Z)

- In progress: REQ-004 test-writer (2026-12-26T16:54:27Z)
- RED: REQ-004 (2026-12-26T16:54:27Z): not run on its own. Tests and code landed in one step
- GREEN: REQ-004 (2026-12-26T16:54:27Z)
- Done: REQ-004 (code, primary, low, 2026-12-26T16:54:27Z): custom scoring keeps PC rows with a null bandwidth. A backend-scored mixed fixture with 22 PC laptops reproduces every published rank

Tests run: REQ-004: apps/web 51 passed (2026-12-26T16:54:27Z)

- In progress: U4 living docs (2026-12-26T16:55:03Z)
- RED: U4 living docs (2026-12-26T16:55:03Z)
- GREEN: U4 living docs (2026-12-26T16:55:03Z)
- Done: U4 living docs (docs, primary, low, 2026-12-26T16:55:03Z): frontend spec data loading and filters, README note on the class threshold, and web component.yml at 0.6.0
- Complete: P2 (2026-12-26T16:55:08Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-26T16:55:08Z` |
| End | `2026-12-26T17:06:21Z` |
| Wall clock | `11` |
| Wall clock (s) | `673` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |

Correction: the new device class select reused the id `find-class`, which the LLM-size select already held. The e2e AC-3 test caught it. The select is now `find-device` (2026-12-26T17:03:00Z)

Tests run: ci:local passed: lint, typecheck, coverage, validate, determinism, build, site checks, 39 e2e, audit (2026-12-26T17:03:00Z)

Tests run: verification on mixed roots with 22 and 19 ranked PCs passed (2026-12-26T17:06:14Z)
- Complete: P3 (2026-12-26T17:06:21Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-26T17:06:21Z` |
| End | `2026-12-26T17:17:15Z` |
| Wall clock | `10` |
| Wall clock (s) | `654` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 1 (2026-12-26T17:06:39Z)
- Complete: P4 (2026-12-26T17:06:39Z)

- P4 closed: 2026-12-26T17:17:15Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `32` |
| Total wall clock (s) | `1975` |
| Total agents spawned | `0` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `0` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `1` |
| Phases skipped | `none` |
- CI duration: 33s (run 51980214540, 2026-12-26T17:18:12Z)
- Merged: PR #20 (2026-12-26T17:17:15Z)
