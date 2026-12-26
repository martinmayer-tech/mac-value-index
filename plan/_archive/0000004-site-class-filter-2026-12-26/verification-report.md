# Verification Report - 0000004-site-class-filter

## What ran

- `pnpm ci:local`: every step passed, with 39 end-to-end tests.
- A mixed root in the scratchpad (`MVI_ROOT`) with 40 Macs from the 2026-12-06 snapshot and 22 synthetic PC laptops. The PCs name real parts in `data/pc-parts.json`.
- `pnpm backend score` and `report` on that root, then `astro build` with `MVI_RESULTS_DIR` on its results.
- The same root with 2 PCs removed, so 19 rank under the default profile.

## Per criterion

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | Unit test and the e2e suite | verified | Mac pages render as before. 39 e2e tests pass |
| REQ-001 AC-2 | Real build on the mixed root | verified | The home page conclusion and top 10 name "Intel Core Ultra 7 255H with NVIDIA GeForce RTX 4060 Laptop GPU" |
| REQ-002 AC-1 | Real build, 22 PCs | verified | No hidden-class note. The find page offers the device class select |
| REQ-002 AC-2 | Real build, 19 PCs | verified | "Not shown yet: PC laptop (19 ranked)" on the home and find pages. No PC seller on either page. `report.md` keeps every PC row |
| REQ-002 AC-3 | Real build, 19 PCs | verified | The PC winner gives the fixed conclusion "The best value for this profile is a PC laptop ..." |
| REQ-003 AC-1, AC-2 | Unit tests on the mixed fixture | verified | Filters keep published ranks. `class=laptop-pc&os=windows` round-trips. Unknown values drop |
| REQ-003 AC-3 | e2e on the Mac fixture | verified | No `#find-device` or `#find-os` select |
| REQ-004 AC-1 | Unit test on the mixed fixture | verified | Custom weights reproduce every rank in all 3 profiles, with 22 PC rows |

## Observations

- The sources page still lists a PC source with its listing count when the site hides its class. Source status is not a ranking, so the agent kept it.
- The committed mixed fixture is synthetic. Each PC listing carries the note "Test fixture listing, not a real offer".

## Teardown

The scratch roots stay in the session scratchpad. No server is running.
