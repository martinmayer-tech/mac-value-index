# Acceptance Evidence - 0000008-profiles-and-methodology

## Checks

| Check | Result |
|-------|--------|
| Library audit | No library added |
| Requirement coverage | REQ-001 and REQ-002 map to `describe` and `test` blocks. 4 of 4 criteria verified |
| Lint | 0 errors, 0 warnings |
| Type-check | pass, including `astro check` |
| Tests | pass, 356 unit tests |
| Coverage | pass |
| Validate data | pass |
| Determinism | pass. The committed 2027-01-02 results match a re-score |
| Build and site checks | links, HTML, Lighthouse, and 58 end-to-end tests pass |
| Archetype gates | none installed |
| Security audit | pass. 2 high `domutils` advisories accepted by the human (ADR-0006) |

Self-correction cycles: 1 (the Mac regression test rebuilt with every profile).

## Security

- No new finding above informational.
- S-001 and S-002 carry over from ADR-0006.

## Execution

See `plan/current/verification-report.md`.

## Mac result change

ADR-0021 records it. The 3 existing profiles keep every score, rank, and pick. Stability spans all profiles, so it moves from 4 listings to 3, with matching conclusion text and `isStable` flags.

## Search evidence

No report named a missing program.

## Docs edit pass

- Changed docs: ADR-0021, the decisions index, the backend and frontend specs, the README, and both `component.yml` files.
