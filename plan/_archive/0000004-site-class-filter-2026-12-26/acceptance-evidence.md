# Acceptance Evidence - 0000004-site-class-filter

## Checks

| Check | Result |
|-------|--------|
| Library audit | No library added |
| Requirement coverage | REQ-001 to REQ-004 each map to `describe('req-00n-...')` blocks. 10 of 10 criteria have a test or a recorded check |
| Lint | 0 errors, 0 warnings |
| Type-check | pass, including `astro check` |
| Tests | pass, 51 web tests |
| Coverage | pass |
| Validate data | pass |
| Determinism | pass, no diff in `results/` |
| Build and site checks | links, HTML, Lighthouse, and 39 end-to-end tests pass |
| Archetype gates | none installed |
| Security audit | pass. 2 high `domutils` advisories accepted by the human (ADR-0006) |

Self-correction cycles: 1 (a duplicate element id on the find page).

## Security

- No new finding above informational.
- S-001 and S-002 carry over from ADR-0006.

## Execution

See `plan/current/verification-report.md`. Mixed roots with 22 and 19 ranked PCs ran through `score`, `report`, and the site build.

## Mac result change

None. The backend did not change, and `results/` stays byte-identical.

## Search evidence

No report named a missing program.

## Docs edit pass

- Changed docs: `README.md`, the frontend spec, ADR-0015, and `apps/web/component.yml`.
