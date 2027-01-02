# Build report - 0000022-offer-comparison

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 35 | 0 |
| P1 Plan | 0 | primary | 0 | 27 | 0 |
| P2 Implement | 0 | primary | 7 | 441 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 25 | 0 |
| P4 Ship | 0 | primary | 0 | 2 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000022-offer-comparison

## Parallelism

- No subagent ran. U2 showed what U1 grouped.

## Self-corrections

- Lint `--fix` turned 2 test casts into non-null assertions, which another rule forbids. Avoidable: name test rows in variables from the start.

## Improvement suggestions

- P2: a test that asserts absence passes before the change. Pair it with a presence check in the same unit, as this run did.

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
