# Build report - 0000010-opencl-gpu-metric

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 4 | 247 | 0 |
| P1 Plan | 0 | primary | 1 | 89 | 0 |
| P2 Implement | 0 | primary | 14 | 841 | 0 |
| P3 Validate and Accept | 0 | primary | 4 | 299 | 0 |
| P4 Ship | 0 | primary | 0 | 20 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000010-opencl-gpu-metric

## Parallelism

- All five units ran in sequence. Each one reads the output of the unit before it.
- The primary agent ran every unit itself. The edits were small and spread across many files.

## Self-corrections

- The contracts package has no Node types, so the file-reading test moved to `apps/backend/src/io/`. Avoidable: the plan could have placed it there.
- The REQ-002 log line claimed a full pass while 3 regression tests failed. Avoidable: run the full suite before writing the line, not a filtered one.
- The run 2 fix for M-002 never applied, because Prettier had changed the column widths. Avoidable: check the file after a `sed` edit.

## Improvement suggestions

- P0: weigh row size against touched components before `run-start`, so a split happens before the run opens.
- P2: when tests and code land together, say so in the plan instead of in each RED line.

## Stops

Stops: none

## Inherited failures

Inherited failures: none

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 0 | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| unclassified | unclassified | 5 | 0 |
