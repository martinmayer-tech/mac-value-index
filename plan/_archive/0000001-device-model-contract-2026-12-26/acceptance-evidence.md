# Acceptance Evidence - 0000001-device-model-contract

## Checks

| Check | Result |
|-------|--------|
| Library audit | No avoided library installed |
| Requirement coverage | REQ-001 to REQ-003 each map to a `describe('req-00n-...')` block. 9 of 9 criteria have a covering test |
| Lint | 0 errors, 0 warnings, after ADR-0004 scoped out the pack |
| Type-check | pass |
| Tests | 270 passed, 0 failed. Baseline 255, so 15 new |
| Validate data | pass, 16 files |
| Determinism | pass, no diff in `results/` |
| Build and site checks | links, HTML, Lighthouse, and 38 end-to-end tests pass |
| Archetype gates | none installed |
| Security audit | pass. 2 high `domutils` advisories accepted by the human (ADR-0006) |

Self-correction cycles: 2 (pack lint scope, `parse5` override).

## Security

- S-001 high, accepted by the human: `domutils` `removeSubsets()` CPU use, reachable through `cheerio` traversal.
- S-002 high, accepted by the human: `domutils` `getFeed()`, unreachable.
- S-003 high, mitigated by the `parse5` override (ADR-0005).

## Execution

See `plan/current/verification-report.md`. 8 criteria verified by running the CLI or a live collect. 1 is `not-verifiable`: REQ-002 AC-3, because no live source returns zero products on demand.

## Search evidence

No program was reported missing.

## Docs edit pass

- Changed docs: `docs/mac-value-index-backend.md`, `docs/mac-value-index-system-overview.md`, `docs/quirks.md`, and ADRs 0001 to 0005.
- Cycles: 1. The pass split the listing field sentence into a list and removed a semicolon.
- `prose-check.mjs check` exits 0 on the new docs. The two supplied spec docs keep earlier breaches on lines this run did not touch.
