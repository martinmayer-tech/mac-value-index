# Verification Report - 0000013-fresh-data

## What ran

- `pnpm ci:local`: every step passed, with 331 unit tests and 42 end-to-end tests.
- `pnpm backend run --date 2027-01-02` on a scratch root. It read 4 sources and exited 0.
- `pnpm backend validate` and a re-score of 2027-01-02 in the repo.
- `astro build` on the real results, then a read of the built footers.

## Per criterion

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | The workflow step runs under bash with stub `git` and `gh` | verified | Exit 1, an `::error::` line that names the setting, and a summary link to `compare/main...research/2027-01-04` |
| REQ-001 AC-2 | The same test with `gh pr create` exiting 0 | verified | Exit 0, no error, empty summary |
| REQ-002 AC-1 | e2e on 3 routes, and the real build | verified | The home, find, and sources pages read "Prices and stock as collected on 2027-01-02". A report page gives its own date |
| REQ-002 AC-2 | Unit test on `isStale` | verified | Day 8 gives no notice. Day 9 gives the notice. The real build has none |
| REQ-003 AC-1 | `pnpm backend validate` | verified | Validation passed on 26 files |
| REQ-003 AC-2 | Real build | verified | The home page shows 2027-01-02. `results/index.json` lists 2026-12-28 |

## Collection

| Source | Listings |
|--------|----------|
| apple-uk-new | 186 |
| apple-uk-refurbished | 106 |
| hoxton-macs | 481 |
| macfinder | 38 |

- No anomaly guard failed, and no source failed.
- The 2026-12-28 files match `research/2026-12-28` byte for byte.
- Re-scoring 2027-01-02 gives identical results.

## Observations

- The weekly run still fails at its pull request step until an admin turns on the setting. Its error now says so.
