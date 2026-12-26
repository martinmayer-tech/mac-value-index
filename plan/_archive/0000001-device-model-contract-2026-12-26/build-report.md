# Build report - 0000001-device-model-contract

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 174 | 0 |
| P1 Plan | 0 | primary | 3 | 184 | 0 |
| P2 Implement | 6 | primary | 13 | 811 | 0 |
| P3 Validate and Accept | 0 | primary | 1059 | 63589 | 0 |
| P4 Ship | 0 | primary | 0 | 18 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000001-device-model-contract

## Parallelism

- No parallel batches ran. The concurrency plan put U2 and U4 in one batch, but the agent ran them in sequence, because U4 needed U2's field names.
- The build log records 6 subagent dispatches: a test-writer and an implementer for each of REQ-001 to REQ-003.

## Self-corrections

| Correction | Avoidable |
|------------|-----------|
| ESLint and Prettier scoped away from the RAVINTIO pack (ADR-0004) | Yes. A P0 run of `pnpm check` would have found it before P2 |
| `parse5` override for a high advisory (ADR-0005) | No. The advisory is new, and `main` fails the same audit |

## Improvement suggestions

- P0: run the repo's full `ci:local --fast` as part of the baseline, not only the test command. It would have surfaced the lint and audit failures before any code changed.
- P2: brief the test-writer about exact-match expectations in existing adapter tests. REQ-002 needed one rework for them.
- P2: the improvement loop ran no reviewer cycle for any requirement. Each change was a few lines, but the log should show the reviewer verdict.

## Stops and rework

- `Rework: REQ-002`: two exact-match adapter expectations and one test literal type needed the new fields.
- `Blocked:` P3 security stop on two `domutils` advisories. The human accepted the risk (ADR-0006).
- The pre-push hook blocked the push until that decision.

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
| code | primary | 1 | 0 |
| content | inline | 1 | 0 |
| unclassified | unclassified | 8 | 0 |
