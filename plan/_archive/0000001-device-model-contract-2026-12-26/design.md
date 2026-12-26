# Design - 0000001-device-model-contract

## Feature
- Problem: Listings can only describe Apple silicon Macs, so the index cannot hold PCs or servers.
- Adoption mode: retrofit (signal: source in `apps/` and `packages/`, no archive, no `docs/about.md`)
- Feature ID: 0000001-device-model-contract
- Discovery: see `plan/current/discovery.md`
- Version: `0.2.0` (minor bump from `0.1.0`)

## Product Layer
- User stories:
  - US-001: As a maintainer, I tag each listing with a device class and an OS, so that the index can hold PCs and servers later.
  - US-002: As a reader, I see the same Mac rankings after the change, so that I can trust the published results.
- Acceptance criteria confirmed: 5
- Constraints: north star Limits. Mac rankings stay identical. No new dependencies.
- Integrations: none

## Architecture Layer
- Latency target: not applicable (batch CLI). `pnpm backend score` stays within 10% of the baseline time.
- Availability target: not applicable (static site)
- Scalability target: not applicable
- Security: no auth. All data is public price and benchmark data.
- Data privacy: no regulated data, no PII
- Observability: standard defaults (CLI exit codes and stderr)
- Cost boundary: zero new cost

## Engineering Layer
- Stack: TypeScript 6 / Node.js 22 / pnpm / zod / Vitest / Astro 7 unchanged / GitHub Actions / Build target: ci-only
- Components:
  - contracts: zod schemas for every data file. Gains `DEVICE_CLASSES`, `OPERATING_SYSTEMS`, and two listing fields.
  - backend: collect, score, and report. Each Mac adapter sets the two fields.
- Data ownership: backend writes `data/listings/` and `results/`. contracts owns the schemas.
- Deployment: unchanged. GitHub Pages from `main`.
- API versioning: `schemaVersion` stays 1, because the change is additive with input defaults (ADR-0002).

## Component Paths
- packages/contracts/
- apps/backend/
- apps/web/
- results/
- data/
- product.yml
- packages/config/
- .prettierignore
- docs/quirks.md
- pnpm-workspace.yaml
- pnpm-lock.yaml

## Scope
- In: device class and OS constants, enums, listing fields, adapter output, regenerated results, `component.yml` for contracts and backend.
- Out: CPU and GPU benchmark parts, PC and server sources, site filters.
- Deferred: new form factors (`mini`, `tower`, `rack`). Rows 6 and 7 add them with their classes. Nothing blocks on them now.

## Assumptions
- The site reads result listings through the schema, so extra fields need no site change. Impact if wrong: the site build fails and needs a type fix.

## Risks
- Regenerated results change ranking order. Likelihood low, impact high. A regression test compares every ranking entry.
- Strict schemas elsewhere reject the new fields. Likelihood medium, impact low. The full suite and `pnpm backend validate` catch it.

## Dependencies
- Upstream: none
- Downstream: roadmap rows 2 to 8
- Approved dependencies: none

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - device-class-os-fields | ravintio-implement | Schema change with tests in contracts |
| REQ-002 - adapters-set-device-fields | ravintio-implement | Adapter output change with recorded-response tests |
| REQ-003 - mac-rankings-unchanged | ravintio-implement | Regression test and regenerated results |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 25 Dec 2026 @ 08:22 PM UTC
