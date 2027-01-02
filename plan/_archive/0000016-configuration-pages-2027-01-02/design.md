# Design - 0000016-configuration-pages

## Feature
- Problem: no page on the site describes one listing.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000015-compare-listings-2027-01-02/`)
- Feature ID: 0000016-configuration-pages
- Discovery: see `plan/current/discovery.md`
- Version: `0.10.0` (minor bump from `0.9.0`)

## Product Layer
- User stories:
  - US-001: As a buyer, I see a listing's price over time as a chart.
  - US-002: As a buyer, I open one page with a listing's price, scores, benchmarks, and source.
  - US-003: As a buyer, I reach the page from the find table, the compare panel, and the top 10.
- Acceptance criteria confirmed: 3
- Constraints: north star Limits. No client JavaScript outside the island.
- Integrations: none

## Architecture Layer
- Latency target: not applicable (static site)
- Availability target: not applicable
- Scalability target: one page per ranked listing, 240 today
- Security: no new input
- Data privacy: no regulated data, no PII
- Observability: not applicable
- Cost boundary: zero new cost

## Engineering Layer
- Stack: TypeScript 6 / Node.js 22 / pnpm / Astro / Preact / Vitest / Playwright / Build target: ci-only
- Components:
  - `apps/web/src/lib/price-chart.ts` (new): `renderPriceChart` returns an SVG string. It breaks the line at gaps and gives each point a title.
  - `apps/web/src/pages/listing/[id].astro` (new): one page per row of `buildRankingData` on the latest snapshot.
  - `FindMac.tsx`, `index.astro`: links to the page.
- Data ownership: backend owns `results/`. Web reads only.
- Deployment: unchanged
- API versioning: no contract change

## Component Paths
- apps/web/
- docs/
- README.md
- product.yml

## Scope
- In: the chart library, the listing page, and links.
- Out: backend, contracts, and pages for delisted offers.
- Deferred: none.

## Assumptions
- 240 more pages keep the build under 60 s. Impact if wrong: slower CI.

## Risks
- The link checker and HTML validator run on 240 more pages. Likelihood low, impact low.

## Dependencies
- Upstream: 0000014-price-history, 0000015-compare-listings
- Downstream: 0000017-price-drop-feed
- Approved dependencies: none

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - price-chart | ravintio-implement | Pure library with unit tests |
| REQ-002 - listing-page | ravintio-implement | Astro page with e2e |
| REQ-003 - page-links | ravintio-implement | Links with e2e |

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 02 Jan 2027 @ 02:08 PM UTC
