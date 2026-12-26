---
title: 'Build Log - 0000001-device-model-contract'
summary: 'Working record of the pipeline run, maintained by the orchestrator.'
---

# Build Log - 0000001-device-model-contract

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
| ------- | ------- |
| Feature ID | `0000001-device-model-contract` |
| Pipeline start | `2026-12-25T20:20:05Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
| ------- | ------- |
| Start | `2026-12-25T20:20:05Z` |
| End | `2026-12-25T20:22:59Z` |
| Wall clock | `2` |
| Wall clock (s) | `174` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |

Adoption mode: retrofit (signal: source in `apps/` and `packages/`, no archive, no `docs/about.md`).

Version: `0.1.0` in `package.json`. This run bumps to `0.2.0` (minor, additive).

Backlog pickup: none open.

Baseline: started 2026-12-25T20:20:40Z in a clean clone. Output in the scratchpad `baseline.txt`. Result: 255 tests pass, `None.` recorded.

Product id: `mac-value-index`, from the repo name. `product.yml` lands after the design confirms.

P0 exchange (problem): Q: What user problem does this feature solve? / A: The ranking can only describe Apple silicon Macs. PC and server listings need a device class and an OS before any later feature can add them. Source: north star Goal, roadmap row 1.

P0 exchange (scope): Q: Does the device model include CPU and GPU parts now? / A: No. CPU and GPU benchmark parts belong to row 2, which owns the benchmark table. Row 1 adds device class and OS only. Source: roadmap rows 1 and 2, thin-slice practice.

P0 exchange (compatibility): Q: How do the historical snapshots stay valid? / A: The new fields take a zod default of `mac` and `macos` on input. Committed snapshots parse unchanged, and `schemaVersion` stays 1. Source: north star Limit on Mac results, ADR-0002.

P0 exchange (acceptance): Q: How is "Mac scores unchanged" measured? / A: Every ranking entry in the regenerated `results/2026-12-06/results.json` matches the committed one. Only the new listing fields differ. Source: north star Limit, determinism check.

P0 exchange (components): Q: Which components change? / A: `packages/contracts` (schema) and `apps/backend` (adapters and collect). Each gets a `component.yml`. Source: CLAUDE.md Hard Limit 2.

Scope Lock (happy path): Collect sets `deviceClass` and `os` on each Mac listing. Scoring then gives the same rankings as before. [source: agent]

Scope Lock (first-run path): Older snapshots parse with the defaults. The first score run after the change needs no data migration. [source: agent]

Scope Lock (error path): A listing with an unknown device class or OS fails validation with a field path, and `pnpm backend validate` exits 2. [source: agent]

Scope Lock (cross-session continuity): Every artifact commits at once. An interrupted run resumes from the build log, and regenerated results stay deterministic. [source: agent]

Scope Lock complete. All four scenario paths captured.

- Design confirmed: agent (2026-12-25T20:22:53Z)
- Complete: P0 (2026-12-25T20:22:59Z)

### P1: Plan

| Field | Value |
| ------- | ------- |
| Start | `2026-12-25T20:22:59Z` |
| End | `2026-12-25T20:26:03Z` |
| Wall clock | `3` |
| Wall clock (s) | `184` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |

- Complete: P1 (2026-12-25T20:26:03Z)

### P2: Implement

| Field | Value |
| ------- | ------- |
| Start | `2026-12-25T20:26:03Z` |
| End | `2026-12-25T20:39:34Z` |
| Wall clock | `13` |
| Wall clock (s) | `811` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `6` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |

- In progress: REQ-001 test-writer (2026-12-25T20:26:28Z)
- Done: REQ-001 test-writer (code, haiku, low, 2026-12-25T20:27:13Z)
- In progress: REQ-001 implementer (2026-12-25T20:27:13Z)
- Done: REQ-001 implementer (code, haiku, low, 2026-12-25T20:28:14Z)
- Done: REQ-001 refactor (code, primary, low, 2026-12-25T20:28:14Z): sample listing and test bracket access fixed for tsc
- Improve: REQ-001: no reviewer cycle. The change is three enum lines and two fields, so the agent judged no change worth making (2026-12-25T20:28:14Z)
  Tests run: REQ-001: packages/contracts/src/contracts.test.ts, packages/contracts/src/results.test.ts (2026-12-25T20:28:14Z)
- In progress: REQ-002 test-writer (2026-12-25T20:28:23Z)
- Done: REQ-002 test-writer (code, haiku, low, 2026-12-25T20:29:35Z)
- In progress: REQ-002 implementer (2026-12-25T20:29:35Z)
- Done: REQ-002 implementer (code, haiku, low, 2026-12-25T20:31:04Z)
- Rework: REQ-002 (REQ-002 refactor): two exact-match adapter expectations and a test literal type needed the new fields (2026-12-25T20:31:04Z)
- Done: REQ-002 refactor (code, primary, low, 2026-12-25T20:31:04Z)
- Improve: REQ-002: no reviewer cycle. Each adapter gains two literal lines, so the agent judged no change worth making (2026-12-25T20:31:04Z)
  Tests run: REQ-002: apps/backend/src/collect/ (2026-12-25T20:31:04Z). The golden results.json test fails until REQ-003 updates it.
- In progress: REQ-003 test-writer (2026-12-25T20:31:22Z)
- Done: REQ-003 test-writer (code, haiku, low, 2026-12-25T20:31:54Z)
- In progress: REQ-003 implementer (2026-12-25T20:31:54Z)
- Done: REQ-003 implementer (content, primary, none, 2026-12-25T20:32:14Z): regenerated results/2026-12-06/results.json and the golden results.json. Diff is additions only: 706 and 18 lines of deviceClass and os.
- Done: REQ-003 refactor (code, primary, none, 2026-12-25T20:32:14Z): no refactor needed
- Improve: REQ-003: no change worth making (2026-12-25T20:32:14Z)
  Tests run: REQ-003: apps/backend/src/scoring/ 56 passed. pnpm backend validate passed on 16 files (2026-12-25T20:32:14Z)
- In progress: U4 living docs (2026-12-25T20:32:32Z)
- RED: U4 (2026-12-25T20:32:34Z)
- GREEN: U4 (2026-12-25T20:32:40Z)
- Done: U4 (content, inline, none, 2026-12-25T20:32:40Z)

Deviation: pnpm check linted the RAVINTIO pack, which this branch adds to main for the first time. ESLint and Prettier now skip pack-owned paths (ADR-0004). Design Component Paths gain packages/config/, .prettierignore, and docs/quirks.md. Recorded in docs/quirks.md (2026-12-25T20:35:28Z)
Tests run: full suite: 270 passed, 0 failed (2026-12-25T20:35:28Z)
- Complete: P2 (2026-12-25T20:39:34Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-25T20:39:34Z` |
| End | `2026-12-26T14:19:23Z` |
| Wall clock | `1059` |
| Wall clock (s) | `63589` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Version: parse5 8.1.1 latest at registry.npmjs.org (2026-12-25T20:39:56Z) (2026-12-25T20:39:56Z)
- Security decision: the human accepted GHSA-42h4-gpjh-8xhf and GHSA-67qx-9g9r-35qr. Audit ignore added (ADR-0006). Backlog 0000009 tracks removal (2026-12-26T14:18:19Z) (2026-12-26T14:18:19Z)
- Complete: P3 (2026-12-26T14:19:23Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-26T14:19:23Z` |
| End | `2026-12-26T14:41:46Z` |
| Wall clock | `22` |
| Wall clock (s) | `1343` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 2 (pack lint scope, parse5 override) (2026-12-26T14:19:41Z)
- Complete: P4 (2026-12-26T14:19:41Z)
- Correction: the refactor steps and the REQ-003 results regeneration ran in the primary agent's own context, not as inline units. Their Done lines now name tier primary (2026-12-26T14:19:53Z) (2026-12-26T14:19:53Z)

- P4 closed: 2026-12-26T14:41:46Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `1101` |
| Total wall clock (s) | `66101` |
| Total agents spawned | `6` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `6` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `2` |
| Phases skipped | `none` |
- CI duration: 2s (run 51961767088, 2026-12-26T14:43:00Z)
- Merged: PR #16 (2026-12-26T14:41:46Z)
