# Verification Report - 0000002-cross-platform-benchmarks

## What ran

- `bash scripts/ci-local.sh`: every step passed, including the audit with the ADR-0006 ignore entries.
- `pnpm backend parts --date 2026-12-26`, live against Notebookcheck, with the seeded wanted list.
- `pnpm backend parts` with `MVI_ROOT` set to a scratch root that holds one real and one missing URL.
- `node` against the built `packages/contracts/dist/index.js`, with `data/pc-parts.json`.
- `pnpm backend validate`.

## Per criterion

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | CLI: parse `data/pc-parts.json` | verified | `safeParse` success on 15 CPUs and 12 GPUs |
| REQ-001 AC-2 | CLI: parse the file with a CPU added twice | verified | Failed with `cpus: duplicate cpu id "intel-core-ultra-7-155h"` |
| REQ-001 AC-3 | CLI: parse an empty wanted list | verified | Returned two empty arrays |
| REQ-002 AC-1 | Live run | verified | Intel Core Ultra 7 155H: 2377 and 12275 from the Geekbench 6.7.1 blocks. The page also holds Geekbench 7.0 and 6.0 blocks |
| REQ-002 AC-2 | Live run | verified | RTX 4060 Laptop: OpenCL 92316. The Vulkan block reads 89093 |
| REQ-002 AC-3 | Unit test only | not-verifiable | No live page lacks every Geekbench 6 block on demand. `parts.test.ts` and `collect-parts.test.ts` cover it |
| REQ-003 AC-1 | Live run, then `validate` | verified | 27 of 27 parts scored, wanted-list order, 28 requests. `validate` passed 18 files |
| REQ-003 AC-2 | Scratch root with a missing URL | verified | One warning with HTTP 404. Entry `missing-cpu` has null scores and the note `HTTP 404 on 2026-12-26` |
| REQ-003 AC-3 | Determinism step and `git diff origin/main -- results/` | verified | No diff in `results/` |

## Teardown

The agent deleted the scratch root. No server is running.
