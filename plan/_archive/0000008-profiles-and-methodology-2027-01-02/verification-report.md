# Verification Report - 0000008-profiles-and-methodology

## What ran

- `pnpm ci:local`: every step passed, with 356 unit tests and 58 end-to-end tests.
- `pnpm backend validate`, `score`, and `report` on the latest snapshot.
- A JSON comparison of each existing profile's results before and after the re-score.
- The real build, its link check, and its HTML check.

## Per criterion

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | Unit test | verified | homelab validates, is not the default, and orders its weights as designed |
| REQ-001 AC-2 | Unit test | verified | 4 profiles. Homelab ranks 261 listings and excludes 134, each below a floor |
| REQ-002 AC-1 | e2e | verified | The section names Geekbench, OpenCL, memory bandwidth, 20 scored listings, and the classes shown |
| REQ-002 AC-2 | e2e | verified | The methodology intro and home description name PCs and drop the Mac-only question |

## Existing profiles

| Profile | Scores, ranks, and picks | Conclusion text |
|---------|--------------------------|-----------------|
| secondary-dev-llm | identical | "all 3 profiles" now reads "all 4 profiles" |
| cpu-heavy | identical | "all 3 profiles" now reads "all 4 profiles" |
| memory-heavy | identical | identical |

- Listings keep every field apart from `isStable`. One listing leaves the stable set, which drops from 4 to 3.
- The 2026-12-06 regression baseline passes with its own 3 profiles.

## Real data

- The find page offers "Homelab and build server".
- The methodology page reads "Classes shown for 2027-01-02: Mac."
- The link check resolves 4,649 internal links.
