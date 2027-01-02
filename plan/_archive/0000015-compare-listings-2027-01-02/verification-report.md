# Verification Report - 0000015-compare-listings

## What ran

- `pnpm ci:local`: every step passed, with 347 unit tests and 49 end-to-end tests.
- `astro build` on the real results, then the find page with `?cmp=` and the top 3 default-profile ids, in Chromium at 1280 px.
- Lighthouse on `/find/`, 5 runs.

## Per criterion

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | Unit test | verified | A fifth id leaves the set unchanged. A present id leaves it |
| REQ-001 AC-2 | Unit test | verified | Unknown and repeated ids drop. `cmp` encodes 2 ids. 5 ids decode to 4 |
| REQ-002 AC-1 | Unit test | verified | Price marks the cheapest. Value score marks the highest. Rank text matches |
| REQ-002 AC-2 | Unit test | verified | One column marks nothing. A full tie marks nothing |
| REQ-003 AC-1 | e2e | verified | 4 ticks give 4 columns, `cmp` in the URL, and a disabled fifth box |
| REQ-003 AC-2 | e2e with axe | verified | A shared link opens 2 columns with "Best" marks. axe finds no violation in the panel |
| REQ-003 AC-3 | e2e | verified | Remove leaves 1 column. Clear closes the panel and drops `cmp` |

## Real data

- The panel showed 3 Mac mini columns, each with its hardware, memory, and storage.
- Best marks: £775 price, rank 1, value 36.18, capability 38.1, and the M6 benchmarks.
- Fully tied rows (storage and warranty) mark no cell.

## Page weight and Lighthouse

| Measure | Before | After |
|---------|--------|-------|
| `/find/` gzip | 60,825 B | 62,043 B |
| Lighthouse `/find/`, 5 runs | median 0.93 (0000014) | 0.96, 0.96, 0.98, 0.96, 0.96 |

## Observations

- The host was less busy during these Lighthouse runs than during 0000014's, so the two medians do not compare directly.
