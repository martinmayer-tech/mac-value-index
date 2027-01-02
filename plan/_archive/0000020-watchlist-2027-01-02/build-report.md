# Build report - 0000020-watchlist

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 31 | 0 |
| P1 Plan | 0 | primary | 0 | 29 | 0 |
| P2 Implement | 0 | primary | 8 | 517 | 0 |
| P3 Validate and Accept | 0 | primary | 8 | 507 | 0 |
| P4 Ship | 0 | primary | 0 | 12 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000020-watchlist

## Parallelism

- No subagent ran. U2 used what U1 built.

## Self-corrections

- The CSS star joined the toggle's accessible name. Avoidable: generated content counts in the name unless it carries empty alternative text.
- 240 server-rendered Watch buttons added 1.2 KB gzip and cost local Lighthouse points. Avoidable: the design could have placed island-only controls after hydration.

## Improvement suggestions

- P1: render controls that need the island after hydration by default.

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
