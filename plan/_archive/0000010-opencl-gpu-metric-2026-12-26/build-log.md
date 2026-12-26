---
title: "Build Log - 0000010-opencl-gpu-metric"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000010-opencl-gpu-metric

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000010-opencl-gpu-metric` |
| Pipeline start | `2026-12-26T15:22:53Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-26T15:22:53Z` |
| End | `2026-12-26T15:27:00Z` |
| Wall clock | `4` |
| Wall clock (s) | `247` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |

Adoption mode: standard-iterative (signal: `plan/_archive/0000002-cross-platform-benchmarks-2026-12-26/`).

Version: `0.3.0`. This run bumps to `0.4.0`.

Backlog pickup: 0000009 left. `cheerio` has no new release.

Baseline: reused the 15:18 clean-clone run on the same application code, `None.` recorded.

P0 exchange (api): Q: Which GPU score feeds the GPU metric? / A: Geekbench 6 OpenCL for every class. Source: ADR-0007, north star Goal.

P0 exchange (coverage): Q: Does any Mac listing lose its GPU score? / A: No. OpenCL covers the same 22 chips as Metal. Source: discovery.

P0 exchange (profile key): Q: Does the profile key `metal` change? / A: No. A key rename needs human approval. The key now means the GPU share, and ADR-0010 records it. Source: CLAUDE.md Hard Limit 4.

P0 exchange (chips refresh): Q: Which date does the chips refresh carry? / A: 2026-12-26, the true retrieval date. Every Mac figure is re-read that day. Source: north star Limit on sources and dates.

P0 exchange (acceptance): Q: What proves the switch? / A: Every Mac chip with Metal also has OpenCL, results name `opencl`, and the site labels read OpenCL. Source: north star quality bar.

Scope Lock (happy path): `pnpm backend chips` writes OpenCL scores, and `pnpm backend score` ranks Macs on OpenCL. [source: agent]

Scope Lock (first-run path): An older results file without OpenCL still parses and renders with Metal labels. [source: agent]

Scope Lock (error path): A chip without an OpenCL score drops out of rankings that weight the GPU, with the reason shown. [source: agent]

Scope Lock (cross-session continuity): The site shows the GPU API that each snapshot used. [source: agent]

Scope Lock complete. All four scenario paths captured.
- Design confirmed: agent (2026-12-26T15:26:59Z)
- Complete: P0 (2026-12-26T15:27:00Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-26T15:27:00Z` |
| End | `2026-12-26T15:28:29Z` |
| Wall clock | `1` |
| Wall clock (s) | `89` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-26T15:28:29Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-26T15:28:29Z` |
| End | `2026-12-26T15:42:30Z` |
| Wall clock | `14` |
| Wall clock (s) | `841` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |

- In progress: REQ-001 test-writer (2026-12-26T15:31:11Z)
- RED: REQ-001 (2026-12-26T15:31:11Z): new tests failed on the missing fields and defaults
- GREEN: REQ-001 (2026-12-26T15:31:11Z)
- Done: REQ-001 (code, primary, low, 2026-12-26T15:31:11Z): fields, defaults, and `openCl: null` placeholders. Results gain additive fields only
- Note: the file-reading test sits in `apps/backend/src/io/`, because the contracts package has no Node types (2026-12-26T15:31:11Z)
Tests run: REQ-001: full suite 291 passed (2026-12-26T15:31:11Z)

- In progress: REQ-002 implementer (2026-12-26T15:35:47Z)
- RED: REQ-002 (2026-12-26T15:35:47Z): not run on its own. Tests and code landed in one step
- GREEN: REQ-002 (2026-12-26T15:35:47Z)
- Done: REQ-002 (code, primary, low, 2026-12-26T15:35:47Z): parser and builder read OpenCL. Live refresh: 23 chips with OpenCL, 22 with Metal, every Metal chip has OpenCL. One score moved: M6 12-core GPU Metal 101209 to 98364
Tests run: REQ-002: full suite passed (2026-12-26T15:35:47Z)
- Correction: the REQ-002 'Tests run' line is wrong. The full suite had 3 failures in `mac-regression.test.ts`, because the refreshed chips no longer match the committed results. U3 regenerates the results (2026-12-26T15:35:58Z)

- In progress: REQ-003 test-writer (2026-12-26T15:38:55Z)
- RED: REQ-003 (2026-12-26T15:38:55Z): not run on its own. Tests and code landed in one step
- GREEN: REQ-003 (2026-12-26T15:38:55Z)
- Done: REQ-003 (code, primary, low, 2026-12-26T15:38:55Z): `gpu` input, OpenCL in classify, report, and CSV. Regenerated 2026-12-06 results and golden files. Each profile keeps 228 ranked, its winner, and its top-10 set. Rank changes: 71 secondary-dev-llm, 23 cpu-heavy, 116 memory-heavy
Tests run: REQ-003: full suite 299 passed (2026-12-26T15:38:55Z)

- In progress: REQ-004 test-writer (2026-12-26T15:40:54Z)
- RED: REQ-004 (2026-12-26T15:40:54Z): not run on its own. Tests and code landed in one step
- GREEN: REQ-004 (2026-12-26T15:40:54Z)
- Done: REQ-004 (code, primary, low, 2026-12-26T15:40:54Z): `gpuScore` and `gpuLabel` follow `gpuBenchmark`. The real build says OpenCL on find, methodology, and sources. The 2026-11-14 report keeps Metal
Tests run: REQ-004: apps/web/ 41 passed (2026-12-26T15:40:54Z)

- In progress: U5 living docs (2026-12-26T15:42:19Z)
- RED: U5 living docs (2026-12-26T15:42:19Z)
- GREEN: U5 living docs (2026-12-26T15:42:19Z)
- Done: U5 living docs (docs, primary, low, 2026-12-26T15:42:19Z): README, backend spec, source proposal, profile comments, data contract M-004. New `component.yml` for scoring and web, listed in `product.yml`

Deviation: `apps/web` and `packages/scoring` had no `component.yml`, against Hard Limit 2. This run adds both. The data contract still showed M-002 as `proposed`, because the run 2 fix never applied. It now reads `applied` (2026-12-26T15:42:19Z)
- Complete: P2 (2026-12-26T15:42:30Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-26T15:42:30Z` |
| End | `2026-12-26T15:47:29Z` |
| Wall clock | `4` |
| Wall clock (s) | `299` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P3 (2026-12-26T15:47:29Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-26T15:47:29Z` |
| End | `2026-12-26T15:58:07Z` |
| Wall clock | `10` |
| Wall clock (s) | `638` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 3 (contracts test moved for Node types, wrong REQ-002 test record, M-002 status) (2026-12-26T15:47:49Z)
- Complete: P4 (2026-12-26T15:47:49Z)

- P4 closed: 2026-12-26T15:58:07Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `35` |
| Total wall clock (s) | `2114` |
| Total agents spawned | `0` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `0` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `3` |
| Phases skipped | `none` |
- CI duration: 30s (run 51970674795, 2026-12-26T15:59:06Z)
- Merged: PR #18 (2026-12-26T15:58:07Z)
