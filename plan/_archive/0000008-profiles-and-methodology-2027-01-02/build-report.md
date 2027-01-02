# Build report - 0000008-profiles-and-methodology

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 60 | 0 |
| P1 Plan | 0 | primary | 1 | 62 | 0 |
| P2 Implement | 0 | primary | 7 | 473 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 55 | 0 |
| P4 Ship | 0 | primary | 0 | 2 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000008-profiles-and-methodology

## Parallelism

- No subagent ran. U2 read the results U1 wrote.

## Self-corrections

- The Mac regression test rebuilt its baseline with every profile, so a new profile failed it. Avoidable: the test's scope was visible in its file before the re-score.

## Improvement suggestions

- P0: list each test that reads `profiles/` before a profile change.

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
