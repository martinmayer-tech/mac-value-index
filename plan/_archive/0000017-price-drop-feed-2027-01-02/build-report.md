# Build report - 0000017-price-drop-feed

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 42 | 0 |
| P1 Plan | 0 | primary | 0 | 36 | 0 |
| P2 Implement | 0 | primary | 13 | 792 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 73 | 0 |
| P4 Ship | 0 | primary | 0 | 11 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000017-price-drop-feed

## Parallelism

- No subagent ran. Each unit depended on the one before it.

## Self-corrections

- The first REQ-003 RED run failed on a zod import that the web package lacks. Avoidable: check the package's dependencies before an import.
- A profile result holds `profile.id`, not `profileId`. Vitest does not type-check, so the test and the code shared the fault until `astro check` ran. Avoidable: run the type-check before GREEN.
- The quick search e2e test expected one query key order. The fault predates this run.

## Improvement suggestions

- P2: run `astro check` as part of each GREEN, since Vitest strips types.
- P2: build a test oracle from a second source, not the code's own lookup.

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
