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
