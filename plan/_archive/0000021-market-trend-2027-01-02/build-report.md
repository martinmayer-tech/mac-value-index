# Build report - 0000021-market-trend

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 56 | 0 |
| P1 Plan | 0 | primary | 0 | 27 | 0 |
| P2 Implement | 0 | primary | 9 | 588 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 26 | 0 |
| P4 Ship | 0 | primary | 0 | 2 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000021-market-trend

## Parallelism

- No subagent ran. U2 drew what U1 computed.

## Self-corrections

- The AC-1 test asked for 99.611 to 3 places, where the value is 99.61175. Avoidable: compute the oracle value before writing it.
- The wide chart shrank its labels on phones, and a scroll region failed the lint. Avoidable: design charts for 390 px from the start.

## Improvement suggestions

- P1: test a build-time chart at 390 px in the plan's NFRs.

## Stops

- Stops: none.

## Inherited failures

Inherited failures: none.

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
| unclassified | unclassified | 3 | 0 |
