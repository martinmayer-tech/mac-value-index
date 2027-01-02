# Verification Report - 0000020-watchlist

## What ran

- `pnpm ci:local`: every step passed, with 362 unit tests and 61 end-to-end tests.
- The real build, its link check, and its HTML check.
- Lighthouse on `/find/`, 5 runs.

## Per criterion

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | Unit test | verified | A repeat, a bad id, and 60 ids give 50 unique ids. Bad text gives an empty list. Toggles add, remove, and refuse a 51st id |
| REQ-001 AC-2 | Unit test | verified | 1 dropped, 1 steady, and 1 unknown id give 2 listed and 1 drop |
| REQ-002 AC-1 | e2e | verified | 2 toggles stay pressed after a reload. Watched only shows 2 rows. The URL holds no watch key |
| REQ-002 AC-2 | e2e | verified | The status reads "2 watched listings, 1 with a price drop". axe finds no violation |

## Page weight and Lighthouse

| Measure | Result |
|---------|--------|
| `/find/` gzip | 60,561 B, down from 61,848 B after 0000019 |
| Island script gzip | 36,977 B, up 514 B |
| Lighthouse `/find/`, 5 runs | 0.92, 0.96, 0.97, 0.95, 0.93. Median 0.95 |

## Observations

- The Watch and Compare controls now render after hydration only. Without JavaScript, neither control can work, so the server no longer sends 480 dead controls.
