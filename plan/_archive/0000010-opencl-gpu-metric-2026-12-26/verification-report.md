# Verification Report - 0000010-opencl-gpu-metric

## What ran

- `bash scripts/ci-local.sh`: every step passed, 301 tests and 38 end-to-end tests.
- `pnpm backend chips --date 2026-12-26`, live against EveryMac and Notebookcheck, 143 requests.
- `pnpm backend score` and `pnpm backend report` on the 2026-12-06 snapshot.
- `node` against the built `packages/contracts/dist/index.js` and the committed data.
- `pnpm build`, then `grep` on the built pages.
- A throwaway Vitest file that rescored the real 2026-12-06 results in the site code. The agent deleted it after the run.

## Per criterion

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | CLI: parse `results/2026-11-29/results.json` | verified | `gpuBenchmark` read `metal`, and every listing chip had `openCl: null` |
| REQ-001 AC-2 | CLI: parse a real chip with `openCl: 0` | verified | Failed at `geekbench.openCl` |
| REQ-001 AC-3 | CLI: parse results with `gpuBenchmark: vulkan` | verified | Failed at `gpuBenchmark` |
| REQ-002 AC-1 | Live chips run | verified | M4 Pro 20-core: Metal 113768 and OpenCL 69666 from their own blocks |
| REQ-002 AC-2 | Side effect: `data/chips.json` | verified | One Notebookcheck source per chip notes both averages with ranges |
| REQ-002 AC-3 | Count in `data/chips.json` | verified | 0 of 22 Metal chips lack OpenCL. 23 chips have OpenCL |
| REQ-003 AC-1 | Side effect: 2026-12-06 results | verified | All 228 GPU components equal half normalised OpenCL plus half normalised bandwidth |
| REQ-003 AC-2 | Side effect: 2026-12-06 exclusions | verified | 87 exclusions name OpenCL, 0 name Metal |
| REQ-003 AC-3 | Side effect: report files | verified | `report.md` names OpenCL. `ranking.csv` column 17 is `geekbench_opencl` |
| REQ-004 AC-1 | Real site build | verified | Find page: "Minimum GPU (OpenCL) score". Methodology and sources pages say OpenCL |
| REQ-004 AC-2 | Real site build | verified | The 2026-11-14 report page keeps its Metal wording, 70 mentions |
| REQ-004 AC-3 | Throwaway test on real results | verified | Custom weights equal to each profile reproduce every rank: 3 profiles of 228 listings |

## Mac result changes (ADR-0010)

- Each profile keeps 228 ranked listings, 125 exclusions, its winner, and its top-10 set.
- Ranks that moved: 71 in `secondary-dev-llm`, 23 in `cpu-heavy`, and 116 in `memory-heavy`.
- One input figure changed besides OpenCL: the M6 12-core GPU Metal average, 101209 to 98364. Metal no longer feeds the ranking.

## Teardown

No server is running. The throwaway test file is gone.
