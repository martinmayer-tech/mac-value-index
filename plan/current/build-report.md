# Build Report - 0000008-profiles-and-methodology

## Parallelism

- No subagent ran. U2 read the results U1 wrote.

## Self-corrections

- The Mac regression test rebuilt its baseline with every profile, so a new profile failed it. Avoidable: the test's scope was visible in its file before the re-score.

## Improvement suggestions

- P0: list each test that reads `profiles/` before a profile change.

## Stops

- Stops: none.

## Inherited failures

Inherited failures: none.
