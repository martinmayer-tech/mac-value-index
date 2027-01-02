# Verification Report - 0000022-offer-comparison

## What ran

- `pnpm ci:local`: every step passed, with 366 unit tests and 65 end-to-end tests.
- The real build, its link check, its HTML check, and Lighthouse budgets.
- A screenshot of a real listing page with 3 offers.

## Per criterion

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | Unit test | verified | 3 offers in one group, cheapest first, with the £899 tie sorted by seller |
| REQ-001 AC-2 | Unit test | verified | A lone configuration gives an empty list |
| REQ-002 AC-1 | e2e | verified | The twin page lists £1,269 as "This offer", then £1,499 as "£230 more" with a link |
| REQ-002 AC-2 | e2e | verified | A lone listing has no table. axe passes on the twin page |

## Real data

- 75 of 261 listing pages show the table.
- The MacBook Air 15-inch M5 16GB 512GB page lists Hoxton Macs at £1,145, MacFinder at £1,245, and Apple UK new at £1,499.
- That page weighs 2,643 B with gzip -9.
