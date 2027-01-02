# Acceptance Evidence - 0000013-fresh-data

## Checks

| Check | Result |
|-------|--------|
| Library audit | No library added. Two overrides move `ws` and `js-yaml` to patched releases |
| Requirement coverage | REQ-001 and REQ-002 map to `describe('req-00n-...')` blocks. REQ-003 has recorded checks. 6 of 6 criteria verified |
| Lint | 0 errors, 0 warnings |
| Type-check | pass, including `astro check` |
| Tests | pass, 331 unit tests |
| Coverage | pass |
| Validate data | pass, 26 files |
| Determinism | pass, no diff in `results/` |
| Build and site checks | links, HTML, Lighthouse, and 42 end-to-end tests pass |
| Archetype gates | none installed |
| Security audit | pass. 2 high `domutils` advisories accepted by the human (ADR-0006) |

Self-correction cycles: 2 (a type assertion in the new test, and two new advisories at pre-push).

## Security

- S-003 and S-004 fixed by overrides.
- S-001 and S-002 carry over from ADR-0006.

## Execution

See `plan/current/verification-report.md`. The real collection read 811 listings from 4 sources with no guard failure.

## Mac result change

None for existing snapshots. The scoring code did not change. The two new snapshots add results.

## Search evidence

No report named a missing program.

## Docs edit pass

- Changed docs: `README.md`, the frontend spec, and both `component.yml` files.
