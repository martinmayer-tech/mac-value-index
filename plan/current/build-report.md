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
