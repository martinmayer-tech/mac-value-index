# Acceptance Evidence - 0000011-pc-listing-model

## Checks

| Check | Result |
|-------|--------|
| Library audit | No library added |
| Requirement coverage | REQ-001 to REQ-004 each map to `describe('req-00n-...')` blocks. 11 of 11 criteria have a test or a recorded check |
| Lint | 0 errors, 0 warnings |
| Type-check | pass, including `astro check` |
| Tests | 321 passed, 0 failed |
| Coverage | pass. `apps/backend/src/scoring/**` branches 97.26% after one fix |
| Validate data | pass |
| Determinism | pass, no diff in `results/` |
| Build and site checks | links, HTML, Lighthouse, and 38 end-to-end tests pass |
| Archetype gates | none installed |
| Security audit | pass. 2 high `domutils` advisories accepted by the human (ADR-0006) |

Self-correction cycles: 2 (lint on a test destructure, branch coverage below 95%).

## Security

- No new finding above informational.
- S-001 and S-002 carry over from ADR-0006.

## Execution

See `plan/current/verification-report.md`. A mixed snapshot ran end to end through `score`, `report`, `validate`, and the site build.

## Mac result change

None. `results/2026-12-06/` stays byte-identical.

## Search evidence

No report named a missing program.

## Docs edit pass

- Changed docs: `README.md`, the backend spec, the system overview, the data contract, ADRs 0011 to 0013, two migration proposals, and four `component.yml` files.
- Cycles: 1.
