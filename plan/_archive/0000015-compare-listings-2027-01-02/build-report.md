# Build report - 0000015-compare-listings

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 29 | 0 |
| P1 Plan | 0 | primary | 0 | 42 | 0 |
| P2 Implement | 0 | primary | 5 | 335 | 0 |
| P3 Validate and Accept | 0 | primary | 9 | 590 | 0 |
| P4 Ship | 0 | primary | 0 | 2 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000015-compare-listings

## Parallelism

- No subagent ran. U2 and U3 depended on the unit before them.

## Self-corrections

- jsx-a11y refused `tabIndex` on the scroll box. Avoidable: the lint rule is known.
- The real-data panel showed 3 faults that the fixture tests missed. Partly avoidable: a real-data screenshot before the first UI commit would have caught them.

## Improvement suggestions

- P2: screenshot each new UI on real data before its first commit.
- P2: each unit logged its RED and GREEN lines when each run ended. The log check passed first time.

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
| unclassified | unclassified | 4 | 0 |
