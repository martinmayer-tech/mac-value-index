# Build report - 0000004-site-class-filter

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 93 | 0 |
| P1 Plan | 0 | primary | 1 | 66 | 0 |
| P2 Implement | 0 | primary | 8 | 489 | 0 |
| P3 Validate and Accept | 0 | primary | 11 | 673 | 0 |
| P4 Ship | 0 | primary | 0 | 18 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000004-site-class-filter

## Parallelism

- All four units ran in sequence. U2 to U4 each read the hardware view from U1.
- The primary agent ran every unit itself.

## Self-corrections

- The device class select reused the id `find-class`, which the LLM-size select held. Avoidable: grep for an id before adding one.

## Improvement suggestions

- P2: run the e2e suite at the end of each island unit, not only in P3.
- P3: a heredoc that writes three reports in one call failed with an empty tool error. Write each report with its own call.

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
