# Design - 0000019-saving-vs-new

## Feature
- Problem: the site does not show what a refurbished listing saves against new.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000008-profiles-and-methodology-2027-01-02/`)
- Feature ID: 0000019-saving-vs-new
- Discovery: see `plan/current/discovery.md`
- Version: `0.13.0` (minor bump from `0.12.0`)

## Product Layer
- User stories:
  - US-001: As a buyer, I see how much a refurbished listing saves against new.
  - US-002: As a buyer, I see the saving in the details row, the compare panel, and the listing page.
- Acceptance criteria confirmed: 2
- Constraints: north star Limits. No estimated figure: each reference is an observed or seller-stated price.
- Integrations: none

## Architecture Layer
- Latency target: not applicable
- Availability target: not applicable
- Scalability target: one lookup per row
- Security: no new input
- Data privacy: no regulated data, no PII
- Observability: not applicable
- Cost boundary: zero new cost

## Engineering Layer
- Stack: TypeScript 6 / Node.js 22 / pnpm / Astro / Preact / Vitest / Playwright / Build target: ci-only
- Components:
  - `apps/web/src/lib/saving.ts` (new): `newPriceIndex` and `savingFor`.
  - `apps/web/src/lib/ranking-data.ts`: `RankingRow.rrpGbp`.
  - `FindMac.tsx`, `compare.ts`, `listing/[id].astro`: display.
- Data ownership: backend owns `results/`. Web reads only.
- Deployment: unchanged
- API versioning: no contract change

## Deviations
- 2027-01-02T16:13:40Z: the find island receives each row's figures packed into one string, to bring Lighthouse back within budget (ADR-0024).

## Component Paths
- apps/web/
- docs/
- README.md
- product.yml

## Scope
- In: the saving library and its display.
- Out: references from other snapshots.
- Deferred: none.

## Assumptions
- Apple's stated original price equals its new price. Impact if wrong: a wrong saving for up to 4 listings.

## Risks
- A twin key merges 2 configurations that differ in a way the key misses. Likelihood low, impact medium.

## Dependencies
- Upstream: 0000015-compare-listings, 0000016-configuration-pages
- Downstream: none
- Approved dependencies: none

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - saving | ravintio-implement | Pure library with unit tests |
| REQ-002 - saving-display | ravintio-implement | UI with e2e |

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 02 Jan 2027 @ 03:53 PM UTC
