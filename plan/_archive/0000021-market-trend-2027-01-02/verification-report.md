# Verification Report - 0000021-market-trend

## What ran

- `pnpm ci:local`: every step passed, with 364 unit tests and 63 end-to-end tests.
- The real build, its link check, its HTML check, and Lighthouse budgets.
- Screenshots of `/market/` in light and dark mode at 1,100 px, and at 390 px.

## Per criterion

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | Unit test | verified | 100, 94.87, and 99.61, with 1 drop then 1 rise |
| REQ-001 AC-2 | Unit test | verified | A late form factor starts at 100. A step with no match holds. Medians skip unranked rows |
| REQ-002 AC-1 | e2e | verified | A line per form factor, a table row per point, a legend, and the current nav link |
| REQ-002 AC-2 | e2e | verified | The method note names the same-listing rule and the mix. No script. axe passes |

## Real data

| Form factor | Latest index | Median asking price, first to latest |
|-------------|--------------|--------------------------------------|
| Desktop | 99.7 | £2,749 to £2,095 |
| Laptop | 100.0 | £3,299 to £2,419 |

- `/market/` weighs 2,213 B with gzip -9 and holds no script.

## Observations

- The median fell by 24% for desktops and 27% for laptops. The same listings moved by less than 0.5%.
