# Build Report - 0000021-market-trend

## Parallelism

- No subagent ran. U2 drew what U1 computed.

## Self-corrections

- The AC-1 test asked for 99.611 to 3 places, where the value is 99.61175. Avoidable: compute the oracle value before writing it.
- The wide chart shrank its labels on phones, and a scroll region failed the lint. Avoidable: design charts for 390 px from the start.

## Improvement suggestions

- P1: test a build-time chart at 390 px in the plan's NFRs.

## Stops

- Stops: none.

## Inherited failures

Inherited failures: none.
