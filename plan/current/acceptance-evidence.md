# Acceptance Evidence - 0000015-compare-listings

## Checks

| Check | Result |
|-------|--------|
| Library audit | No library added |
| Requirement coverage | REQ-001 to REQ-003 map to `describe` and `test` blocks. 7 of 7 criteria verified |
| Lint | 0 errors, 0 warnings |
| Type-check | pass, including `astro check` |
| Tests | pass, 347 unit tests |
| Coverage | pass |
| Validate data | pass |
| Determinism | pass, no diff in `results/` |
| Build and site checks | links, HTML, Lighthouse, and 49 end-to-end tests pass |
| Archetype gates | none installed |
| Security audit | pass. 2 high `domutils` advisories accepted by the human (ADR-0006) |

Self-correction cycles: 2 (a tabIndex on the scroll box, and three faults seen on real data).

## Security

- No new finding above informational.
- S-001 and S-002 carry over from ADR-0006.

## Execution

See `plan/current/verification-report.md`. The real-data panel compared the top 3 default-profile listings.

## Mac result change

None. The backend did not change, and `results/` stays byte-identical.

## Search evidence

No report named a missing program.

## Docs edit pass

- Changed docs: ADR-0018, the decisions index, the frontend spec, the README, and `apps/web/component.yml`.
