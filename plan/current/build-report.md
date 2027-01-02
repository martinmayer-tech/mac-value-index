# Build Report - 0000022-offer-comparison

## Parallelism

- No subagent ran. U2 showed what U1 grouped.

## Self-corrections

- Lint `--fix` turned 2 test casts into non-null assertions, which another rule forbids. Avoidable: name test rows in variables from the start.

## Improvement suggestions

- P2: a test that asserts absence passes before the change. Pair it with a presence check in the same unit, as this run did.

## Stops

- Stops: none.

## Inherited failures

Inherited failures: none.
