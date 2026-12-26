# Verification Report - 0000001-device-model-contract

## What ran

- `bash scripts/ci-local.sh` in the working tree: every step from a clean build to the end-to-end suite passed. The Security step failed on two `domutils` advisories (see the security report).
- `node` against the built `packages/contracts/dist/index.js`, with listings from `data/listings/2026-12-06.json`.
- `pnpm backend collect --source hoxton-macs`, live against the Hoxton Macs site. The snapshot it wrote was inspected, then deleted.
- `pnpm backend validate`, `pnpm backend score`, and `pnpm backend report`.

## Per criterion

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 | CLI: parse a committed listing that lacks the fields | verified | Input had no `deviceClass`. Output held `mac` and `macos` |
| REQ-001 AC-2 | CLI: parse with `deviceClass: phone`, then `os: beos` | verified | Both failed. Issue paths were `deviceClass` and `os` |
| REQ-001 AC-3 | CLI: `pnpm backend validate` | verified | Exit 0, 16 files |
| REQ-002 AC-1 | Live collect from Hoxton Macs | verified | Source status `ok`. 149 listings, all `mac` and `macos`. The other three adapters ran against recorded responses only |
| REQ-002 AC-2 | Side effect: results ids | verified | The `results.json` diff against `origin/main` has 706 added lines and 0 removed lines, so no listing id changed |
| REQ-002 AC-3 | Unit test only | not-verifiable | No live source returns zero products on demand. `collect.test.ts` covers it |
| REQ-003 AC-1 | Side effect: regenerated `results/2026-12-06/results.json` | verified | 0 removed lines against `origin/main`. Every ranking entry and exclusion is unchanged |
| REQ-003 AC-2 | Side effect: determinism step of `ci-local.sh` | verified | `report.md` and `ranking.csv` showed no diff after `score` and `report` |
| REQ-003 AC-3 | CLI: `pnpm vitest run apps/backend/src/scoring` | verified | Golden `report.md` and `ranking.csv` match with no update |

## Teardown

The live collect snapshot `data/listings/2026-12-25.json` was deleted. No server was left running.
