# Acceptance Evidence - 0000010-opencl-gpu-metric

## Checks

| Check | Result |
|-------|--------|
| Library audit | No library added |
| Requirement coverage | REQ-001 to REQ-004 each map to `describe('req-00n-...')` blocks. 12 of 12 criteria have a covering test or a recorded check |
| Lint | 0 errors, 0 warnings |
| Type-check | pass |
| Tests | 301 passed, 0 failed. Baseline 287, so 14 new |
| Validate data | pass, 18 files |
| Determinism | pass, no diff in `results/` |
| Build and site checks | links, HTML, Lighthouse, and 38 end-to-end tests pass |
| Archetype gates | none installed |
| Security audit | pass. 2 high `domutils` advisories accepted by the human (ADR-0006) |

Self-correction cycles: 3 (contracts test moved for Node types, a wrong REQ-002 test record, the M-002 status).

## Security

- No new finding above informational.
- S-001 and S-002 carry over from ADR-0006.

## Execution

See `plan/current/verification-report.md`. 12 criteria verified by a live run, the CLI, or the real site build.

## Mac result change

ADR-0010 records it. Winners and top-10 sets hold for all three profiles. 210 rank moves in total sit below the top 10.

## Search evidence

No report named a missing program.

## Docs edit pass

- Changed docs: `README.md`, `docs/mac-value-index-backend.md`, `docs/source-proposal.md`, `apps/backend/docs/data-contract.md`, profile comments, ADRs 0009 and 0010, and four `component.yml` files.
- Cycles: 1.
