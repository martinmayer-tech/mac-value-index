# Verification Report - 0000011-pc-listing-model

## What ran

- `bash scripts/ci-local.sh`: every step passed, 321 tests and 38 end-to-end tests.
- A mixed snapshot in a scratch root (`MVI_ROOT`): the 2026-12-06 Mac snapshot plus three PC laptops. The PCs name real parts in `data/pc-parts.json`.
- `pnpm backend score`, `report`, and `validate` on that root.
- `astro build` with `MVI_RESULTS_DIR` pointing at the scratch results.
- `pnpm backend score` and `report` on the real 2026-12-06 snapshot.

## Per criterion

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | CLI: `validate` on the mixed root | verified | "Validation passed: 10 files" with three `laptop-pc` listings |
| REQ-001 AC-2 | Unit test | verified | The snapshot fails at `listings.0` and `listings.1` with the rule messages |
| REQ-001 AC-3 | Unit test on the committed file | verified | `results/2026-12-06/results.json` parses with no `parts` |
| REQ-002 AC-1 | Side effect: mixed results | verified | RTX 4060 laptop GPU share 0.630, equal to 92316 over the best OpenCL score |
| REQ-002 AC-2 | Property test | verified | The split formula holds for inputs with bandwidth |
| REQ-003 AC-1 | CLI: mixed `score` and `report` | verified | 231 ranked per profile. PCs rank 1, 5, and 24 in `secondary-dev-llm`. `report.md` lists "PC part benchmarks" with Notebookcheck links |
| REQ-003 AC-1 | Side effect: `ranking.csv` | verified | The PC row reads "Intel Core Ultra 7 155H, NVIDIA GeForce RTX 4060 Laptop GPU" in `chip_family` |
| REQ-003 AC-2 | Unit test and `validate` | verified | Missing OpenCL names the GPU id. An unknown id names both parts |
| REQ-003 AC-3 | CLI on the real snapshot | verified | `git status` shows no change in `results/` |
| REQ-004 AC-1 | Real `astro build` on the mixed results | verified | Exit 1: "listings.18: listing 1111111111111111 is a laptop-pc listing, and the site shows PC rows only from 0000004-site-class-filter" |
| REQ-004 AC-2 | Real site build | verified | All 9 pages built from the committed results |

## Observations

- The mixed run shows why ADR-0012 matters. A £899 laptop with an RTX 4060 ranks first in two profiles. Its share leans on the GPU alone.
- The synthetic PCs use the seller and dates of a Mac listing. They prove the model only, and the agent did not commit them.

## Teardown

The scratch root stays in the session scratchpad. No server is running.
