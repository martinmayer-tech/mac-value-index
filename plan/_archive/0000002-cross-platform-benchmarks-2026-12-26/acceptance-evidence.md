# Acceptance Evidence - 0000002-cross-platform-benchmarks

## Checks

| Check | Result |
|-------|--------|
| Library audit | No library added |
| Requirement coverage | REQ-001 to REQ-003 each map to `describe('req-00n-...')` blocks. 9 of 9 criteria have a covering test |
| Lint | 0 errors, 0 warnings |
| Type-check | pass |
| Tests | 287 passed, 0 failed. Baseline 270, so 17 new |
| Validate data | pass, 18 files |
| Determinism | pass, no diff in `results/` |
| Build and site checks | links, HTML, Lighthouse, and 38 end-to-end tests pass |
| Archetype gates | none installed |
| Security audit | pass. 2 high `domutils` advisories accepted by the human (ADR-0006) |

Self-correction cycles: 2 (RED commit rejected by lint-staged, unused `url` parameter).

## Security

- No new finding above informational.
- S-001 and S-002 carry over from ADR-0006.

## Execution

See `plan/current/verification-report.md`. 8 criteria verified by a live run or the CLI. 1 is `not-verifiable`: REQ-002 AC-3, because no live page lacks every Geekbench 6 block on demand.

## Coverage

27 of 27 seeded parts have a Geekbench 6 score, above the 90% target.

## Search evidence

No report named a missing program.

## Docs edit pass

- Changed docs: `apps/backend/docs/data-contract.md`, `docs/mac-value-index-backend.md`, `docs/source-proposal.md`, both `component.yml` files, and ADRs 0007 and 0008.
- Cycles: 1. The data contract also had a stale `proposed` status on M-002, now `applied`.
