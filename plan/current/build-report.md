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
