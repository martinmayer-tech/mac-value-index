# Design - 0000022-offer-comparison

## Feature
- Problem: a listing page hides cheaper offers for the same configuration.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000021-market-trend-2027-01-02/`)
- Feature ID: 0000022-offer-comparison
- Discovery: see `plan/current/discovery.md`
- Version: `0.16.0` (minor bump from `0.15.0`)

## Product Layer
- User stories:
  - US-001: As a buyer, I see every offer for the configuration I am viewing.
  - US-002: As a buyer, I compare price, seller, condition, and warranty, and open another offer.
- Acceptance criteria confirmed: 2
- Constraints: north star Limits. No client script outside the island.
- Integrations: none

## Architecture Layer
- Latency target: not applicable
- Availability target: not applicable
- Scalability target: one index build per site build
- Security: build-time only
- Data privacy: no PII
- Observability: not applicable
- Cost boundary: zero new cost

## Engineering Layer
- Stack: TypeScript 6 / Node.js 22 / pnpm / Astro / Vitest / Playwright / Build target: ci-only
- Components:
  - `apps/web/src/lib/offers.ts` (new): `configurationKey`, `offerIndex(rows)`, and `offersFor(row, index)`.
  - `apps/web/src/lib/saving.ts`: imports `configurationKey` from `offers.ts`.
  - `apps/web/src/pages/listing/[id].astro`: the offers table.
- Data ownership: web reads `results/`.
- Deployment: unchanged
- API versioning: not applicable

## Component Paths
- apps/web/
- docs/
- README.md
- product.yml

## Scope
- In: grouping and the table.
- Out: delivery costs.
- Deferred: none.

## Assumptions
- Model, chip, RAM, and SSD name a configuration. Impact if wrong: 2 different machines share a group.

## Risks
- A colour or keyboard layout differs within a group. Likelihood medium, impact low. Each row links to its offer.

## Dependencies
- Upstream: 0000016-configuration-pages, 0000019-saving-vs-new
- Downstream: none
- Approved dependencies: none

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - offer-grouping | ravintio-implement | Pure library with unit tests |
| REQ-002 - offer-table | ravintio-implement | Build-time page with e2e |

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 02 Jan 2027 @ 05:38 PM UTC
