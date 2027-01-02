# Build report - 0000013-fresh-data

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 69 | 0 |
| P1 Plan | 0 | primary | 0 | 56 | 0 |
| P2 Implement | 0 | primary | 15 | 919 | 0 |
| P3 Validate and Accept | 0 | primary | 4 | 279 | 0 |
| P4 Ship | 0 | primary | 0 | 10 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000013-fresh-data

## Parallelism

- The real collection ran in the background while U1, U2, and U4 ran in the foreground.
- No subagent ran. Each unit was small.

## Self-corrections

- ESLint refused two type assertions in the workflow test. Avoidable: the repo bans assertions, and zod parsing was the known pattern.
- Pre-push found two new high advisories, in `ws` and `js-yaml`. Not avoidable: they appeared upstream after the last run.

## Improvement suggestions

- P0: check the last research workflow runs at the start of each run. A month of failed runs went unseen.
- P1: list lockfile paths in the design when the audit may change. An advisory can land at any push.

## Stops

- Stops: none.
- Two design-path hook blocks led to `Deviation:` lines.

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
