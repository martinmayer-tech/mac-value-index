# Acceptance Evidence - 0000014-price-history

## Checks

| Check | Result |
|-------|--------|
| Library audit | No library added |
| Requirement coverage | REQ-001 to REQ-004 map to `describe` and `test` blocks. 9 of 9 criteria verified |
| Lint | 0 errors, 0 warnings |
| Type-check | pass, including `astro check` |
| Tests | pass, 342 unit tests |
| Coverage | pass |
| Validate data | pass |
| Determinism | pass, no diff in `results/` |
| Build and site checks | links, HTML, Lighthouse, and 46 end-to-end tests pass |
| Archetype gates | none installed |
| Security audit | pass. 2 high `domutils` advisories accepted by the human (ADR-0006) |

Self-correction cycles: 4 (fixture counts, a hidden checkbox, page weight, and one low Lighthouse run).

## Security

- No new finding above informational.
- S-001 and S-002 carry over from ADR-0006.

## Execution

See `plan/current/verification-report.md`. The real build notes a £50 drop and a lowest price in the top 10.

## Mac result change

None. The backend did not change, and `results/` stays byte-identical.

## Search evidence

No report named a missing program.

## Docs edit pass

- Changed docs: ADR-0017, the decisions index, the frontend spec, the README, and `apps/web/component.yml`.
