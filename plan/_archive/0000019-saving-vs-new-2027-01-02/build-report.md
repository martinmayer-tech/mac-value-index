# Build report - 0000019-saving-vs-new

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 46 | 0 |
| P1 Plan | 0 | primary | 0 | 33 | 0 |
| P2 Implement | 0 | primary | 8 | 518 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 56 | 0 |
| P4 Ship | 0 | primary | 0 | 2 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000019-saving-vs-new

## Parallelism

- No subagent ran. U2 displayed what U1 computed.

## Self-corrections

- None in the code. One docs sentence ran to 29 words, and the prose check caught it.

## Improvement suggestions

- P1: add a page weight NFR to every run that changes island props. 0000008 grew `/find/` by about 12.5 KB gzip unmeasured.

## Stops

- Rework 1: PR 28 failed the CI Lighthouse performance budget at 0.78. The find island props had grown to 543 KB with a fourth profile. Packing the figures cut `/find/` to 61,848 B gzip (ADR-0024).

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
