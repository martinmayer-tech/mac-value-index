# Build Report - 0000015-compare-listings

## Parallelism

- No subagent ran. U2 and U3 depended on the unit before them.

## Self-corrections

- jsx-a11y refused `tabIndex` on the scroll box. Avoidable: the lint rule is known.
- The real-data panel showed 3 faults that the fixture tests missed. Partly avoidable: a real-data screenshot before the first UI commit would have caught them.

## Improvement suggestions

- P2: screenshot each new UI on real data before its first commit.
- P2: each unit logged its RED and GREEN lines when each run ended. The log check passed first time.

## Stops

- Stops: none.

## Inherited failures

Inherited failures: none.
