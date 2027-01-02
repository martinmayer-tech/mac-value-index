# Build report - 0000016-configuration-pages

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 37 | 0 |
| P1 Plan | 0 | primary | 0 | 36 | 0 |
| P2 Implement | 0 | primary | 11 | 719 | 0 |
| P3 Validate and Accept | 0 | primary | 2 | 179 | 0 |
| P4 Ship | 0 | primary | 0 | 2 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000016-configuration-pages

## Parallelism

- No subagent ran. Each unit depended on the one before it.

## Self-corrections

- AC-1 test data expected a line from a lone point. Avoidable: the test data needed runs of 2 points.
- axe flagged target-size on the compare header links. Avoidable: 2 inline links in one cell sit too close.
- The real-data screenshot showed index spacing and captions with missing spaces. Partly avoidable: prettier strips spaces around JSX expressions.
- U4 closed without RED and GREEN lines. build-log-check caught it at ship, and the checks ran late against the commits.

## Improvement suggestions

- P2: log a docs unit's RED line before the first doc edit, as for code.
- P2: write Astro captions that mix text and expressions as one template string.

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
