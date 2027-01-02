# Verification Report - 0000016-configuration-pages

## What ran

- `pnpm ci:local`: every step passed, with 350 unit tests and 54 end-to-end tests.
- The real build, its link check, and its HTML check.
- A screenshot of a real listing page at 1100 px.
- Lighthouse: 3 runs on a listing page and 5 runs on `/find/`.

## Per criterion

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | Unit test | verified | 2 line runs, 4 titled markers, axis labels, and calendar spacing |
| REQ-001 AC-2 | Unit test | verified | One price gives 1 marker and no line |
| REQ-002 AC-1 | e2e | verified | The drop listing shows £1,609, "-£50", 2 markers, both prices, and 3 profile rows |
| REQ-002 AC-2 | e2e with axe | verified | The listing folder matches the ranked ids. axe finds no violation |
| REQ-003 AC-1 | e2e | verified | The details row, a compare column, and the first top 10 entry open the page |
| REQ-003 AC-2 | `check:links` | verified | 3,529 internal links resolve on the real build |

## Real data

- The real build writes 240 listing pages in 3.6 s.
- The screenshot showed a gap before the first listed snapshot, a rise to £1,595, and 2 flat points at £1,495.

## Page weight and Lighthouse

| Measure | Result |
|---------|--------|
| Listing page gzip | 2,227 B |
| `/find/` HTML | 925,351 B, unchanged |
| Lighthouse listing page, 3 runs | 1.0 in every category |
| Lighthouse `/find/`, 5 runs | 0.94, 0.96, 0.96, 0.93, 0.99. Median 0.96 |
