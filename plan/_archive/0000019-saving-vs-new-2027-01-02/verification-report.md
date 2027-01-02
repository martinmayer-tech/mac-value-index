# Verification Report - 0000019-saving-vs-new

## What ran

- `pnpm ci:local`: every step passed, with 359 unit tests and 59 end-to-end tests.
- The real build, its link check, and its HTML check.
- Lighthouse on `/find/`, 5 runs.

## Per criterion

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | Unit test | verified | £1,269 against a £1,499 twin gives £230, 15.3%, `new-listing` |
| REQ-001 AC-2 | Unit test | verified | A stated price gives `stated-original`. New rows and rows with no reference give null |
| REQ-002 AC-1 | e2e | verified | The details row and the listing page read "£230 less than new (15%)" and name the reference |
| REQ-002 AC-2 | Unit test | verified | The compare row reads the saving and "No reference". New-only sets have no row |

## Real data

- 20 listing pages show a saving, from £104 (12%) upwards.
- No ranked refurbished listing costs more than its reference today.

## Page weight and Lighthouse

| Measure | Result |
|---------|--------|
| `/find/` gzip | 74,821 B. `rrpGbp` adds about 300 B |
| Lighthouse `/find/`, 5 runs | 0.92, 0.94, 0.96, 0.95, 0.97. Median 0.95 |

## Observations

- 0000008 grew `/find/` by about 12.5 KB gzip, through a fourth profile and 261 ranked rows. That run did not measure page weight. Lighthouse stays above the 0.9 budget.
