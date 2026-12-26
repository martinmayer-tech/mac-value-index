# Build report - 0000011-pc-listing-model

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 6 | 377 | 0 |
| P1 Plan | 0 | primary | 2 | 173 | 0 |
| P2 Implement | 0 | primary | 11 | 717 | 0 |
| P3 Validate and Accept | 0 | primary | 6 | 386 | 0 |
| P4 Ship | 0 | primary | 0 | 11 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000011-pc-listing-model

## Parallelism

- All five units ran in sequence. U2 to U4 each read the contracts change from U1.
- The primary agent ran every unit itself.

## Self-corrections

- ESLint flagged an unused destructured name in a test. Avoidable: build the object with the key set to undefined from the start.
- Branch coverage for `apps/backend/src/scoring/**` fell below 95%. Avoidable: run coverage at the end of each unit, not only in P3.

## Improvement suggestions

- P1: check the pack path rules against the repo layout before the first component-path commit.
- P2: run `pnpm vitest run --coverage` on the touched package before each Done line.
- P4: the pack check fix (ADR-0014) belongs in a pack update upstream.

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
