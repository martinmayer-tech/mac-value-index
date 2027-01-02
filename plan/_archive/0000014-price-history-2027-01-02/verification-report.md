# Verification Report - 0000014-price-history

## What ran

- `pnpm ci:local`: every step passed, with 342 unit tests and 46 end-to-end tests.
- `astro build` on the real results (5 snapshots) and on the one-snapshot mixed fixture.
- Lighthouse on `/find/`, 5 runs on this branch and 5 on main.

## Per criterion

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | Unit test | verified | `down`, change -£100, previous £1,000 |
| REQ-001 AC-2 | Unit test | verified | `new` and `returned`, each with a null change |
| REQ-001 AC-3 | Unit test | verified | A falling series is at its lowest. A flat series is not |
| REQ-002 AC-1 | Unit test and e2e | verified | 10 ranked drops and 9 new. Rank 8 reads "-£50" |
| REQ-002 AC-2 | Unit test and e2e | verified | `?drop=1&sort=change` shows 10 rows, and the checkbox writes `drop=1` |
| REQ-002 AC-3 | Unit test and real build | verified | The mixed one-snapshot build has no Change cell and no `#find-drops` |
| REQ-003 AC-1 | e2e | verified | The details list £1,659 on 2026-10-31, £1,609 on 2026-11-14, and the lowest price |
| REQ-004 AC-1 | e2e | verified | Rank 8 shows "Lowest seen" |
| REQ-004 AC-2 | e2e and real build | verified | Fixture: "Down £50 since 2026-10-31. Lowest price seen." Real data: "Down £50 since 2026-12-28. Lowest price seen." |

## Page weight

| Page | main | This branch | Growth |
|------|------|-------------|--------|
| `/find/` uncompressed | 858,796 B | 891,669 B | 32.9 KB |
| `/find/` gzip | 58,343 B | 60,825 B | 2.4 KB |

## Lighthouse on `/find/`

| Build | Scores | Median blocking time |
|-------|--------|----------------------|
| main | 0.95, 0.93, 0.95, 0.93, 0.90 | 305 ms |
| This branch | 0.93, 0.91, 0.93, 0.93, 0.92 | 326 ms |

## Observations

- Unchecking **Price drops only** closes **More filters**, as the other advanced filters do.
