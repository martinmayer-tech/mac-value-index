# Build report - 0000014-price-history

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 107 | 0 |
| P1 Plan | 0 | primary | 0 | 47 | 0 |
| P2 Implement | 0 | primary | 7 | 472 | 0 |
| P3 Validate and Accept | 0 | primary | 18 | 1113 | 0 |
| P4 Ship | 0 | primary | 1 | 60 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000014-price-history

## Parallelism

- No subagent ran. U2 to U4 share `FindMac.tsx`, so they ran in sequence.

## Self-corrections

- The plan counted drops across all fixture listings, not ranked ones. Avoidable: count from the table's own rows.
- Unchecking the drops box closed **More filters**, which hid it from the e2e test. Avoidable: the other advanced filters behave the same way.
- The find page grew by 41.3 KB before the string encoding. Avoidable: Astro's island serialisation is known.
- One Lighthouse run scored 0.88. Not avoidable: main scores 0.90 to 0.95 on the same page.

## Improvement suggestions

- P2: write each unit's RED and GREEN lines when each run ends, not at commit time. The log check flagged three units that shared one time.
- P3: measure page weight against main before the first commit that adds a column.

## Stops

- Stops: none.
- The auto-mode classifier refused a rewrite of batched marker times in the build log.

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
| unclassified | unclassified | 5 | 0 |
