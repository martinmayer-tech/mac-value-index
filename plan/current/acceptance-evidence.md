# Acceptance Evidence - 0000022-offer-comparison

## Checks

| Check | Result |
|-------|--------|
| Library audit | No library added |
| Requirement coverage | REQ-001 and REQ-002 map to `describe` and `test` blocks. 4 of 4 criteria verified |
| Lint | 0 errors, 0 warnings |
| Type-check | pass, including `astro check` |
| Tests | pass, 366 unit tests |
| Coverage | pass |
| Validate data | pass |
| Determinism | pass, no diff in `results/` |
| Build and site checks | links, HTML, Lighthouse, and 65 end-to-end tests pass |
| Archetype gates | none installed |
| Security audit | pass. 2 high `domutils` advisories accepted by the human (ADR-0006) |

Self-correction cycles: 1.

## Security

- No new finding above informational.
- S-001 and S-002 carry over from ADR-0006.

## Execution

See `plan/current/verification-report.md`.

## Mac result change

None. The backend did not change, and `results/` stays byte-identical.

## Search evidence

No report named a missing program.

## Docs edit pass

- Changed docs: the frontend spec, the README, and `apps/web/component.yml`. ADR-0027 records the decision.
