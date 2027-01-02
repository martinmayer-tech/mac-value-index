# Design - 0000008-profiles-and-methodology

## Feature
- Problem: no profile fits a homelab buyer, and no page explains cross-platform comparison.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000017-price-drop-feed-2027-01-02/`)
- Feature ID: 0000008-profiles-and-methodology
- Discovery: see `plan/current/discovery.md`
- Version: `0.12.0` (minor bump from `0.11.0`)

## Product Layer
- User stories:
  - US-001: As a homelab buyer, I rank listings for an always-on container and VM host.
  - US-002: As a reader, I learn how the index compares a PC with a Mac.
- Acceptance criteria confirmed: 2
- Constraints: north star Limits. The 3 existing profiles stay byte-identical.
- Integrations: none

## Architecture Layer
- Latency target: not applicable
- Availability target: not applicable
- Scalability target: 4 profiles per snapshot
- Security: no new input
- Data privacy: no regulated data, no PII
- Observability: not applicable
- Cost boundary: zero new cost

## Engineering Layer
- Stack: TypeScript 6 / Node.js 22 / pnpm / Astro / Preact / Vitest / Playwright / Build target: ci-only
- Components:
  - `profiles/homelab.yaml` (new): weights, reservations, and floors for a homelab host.
  - `results/2027-01-02/` (re-scored): adds the homelab profile.
  - `apps/web/src/pages/methodology.astro`, `apps/web/src/pages/index.astro`: copy.
- Data ownership: backend owns `profiles/` and `results/`. Web reads only.
- Deployment: unchanged
- API versioning: no contract change

## Component Paths
- profiles/
- results/
- apps/backend/
- apps/web/
- docs/
- plan/roadmap.md
- README.md
- product.yml

## Scope
- In: the homelab profile, the latest results, and the methodology copy.
- Out: the discrete-GPU profile and older snapshots.
- Deferred: none.

## Assumptions
- A homelab host reserves 8 GB of RAM and 100 GB of SSD. Impact if wrong: the homelab ranking shifts.

## Risks
- The re-score changes an existing profile. Likelihood low, impact high. A per-profile JSON comparison guards it.

## Dependencies
- Upstream: 0000004-site-class-filter
- Downstream: 0000018-discrete-gpu-llm-profile
- Approved dependencies: none

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - homelab-profile | ravintio-implement | Profile data with backend tests |
| REQ-002 - cross-platform-methodology | ravintio-implement | Page copy with e2e |

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 02 Jan 2027 @ 03:29 PM UTC
