# Build report - 0000002-cross-platform-benchmarks

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 132 | 0 |
| P1 Plan | 0 | primary | 1 | 104 | 0 |
| P2 Implement | 0 | primary | 10 | 620 | 0 |
| P3 Validate and Accept | 0 | primary | 5 | 300 | 0 |
| P4 Ship | 0 | primary | 1 | 71 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000002-cross-platform-benchmarks

## Parallelism

- Every unit ran in sequence, because each one imports the previous unit's output (see the concurrency plan).
- The TDD subagents ran one at a time for the same reason.

## Self-corrections

- lint-staged rejected the REQ-001 RED commit, because the test imports a missing module. Avoidable: the pack could allow a RED-only commit with `--no-verify` and a log line, or skip the separate RED commit.
- The REQ-002 implementer kept an unused `url` parameter. Avoidable: the requirement named the parameter without a use for it.

## Improvement suggestions

- P1: write parser signatures from what the parser reads, not from what the caller holds.
- P2: commit RED and GREEN together when the test imports a new module, and say so in the plan.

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
| unclassified | unclassified | 10 | 0 |
