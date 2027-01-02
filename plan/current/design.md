# Design - 0000021-market-trend

## Feature
- Problem: readers cannot tell whether prices are rising or falling.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000020-watchlist-2027-01-02/`)
- Feature ID: 0000021-market-trend
- Discovery: see `plan/current/discovery.md`
- Version: `0.15.0` (minor bump from `0.14.0`)

## Product Layer
- User stories:
  - US-001: As a buyer, I see whether like-for-like prices are rising or falling.
  - US-002: As a buyer, I read the trend as a chart and as a table.
- Acceptance criteria confirmed: 2
- Constraints: north star Limits. No client script outside the island.
- Integrations: none

## Architecture Layer
- Latency target: not applicable
- Availability target: not applicable
- Scalability target: one point per snapshot
- Security: build-time only. Escaped text in the SVG
- Data privacy: no PII
- Observability: not applicable
- Cost boundary: zero new cost

## Engineering Layer
- Stack: TypeScript 6 / Node.js 22 / pnpm / Astro / Vitest / Playwright / Build target: ci-only
- Components:
  - `apps/web/src/lib/market-trend.ts` (new): `marketTrend(snapshots)`.
  - `apps/web/src/lib/trend-chart.ts` (new): `renderTrendChart(trend)` returns an SVG string.
  - `apps/web/src/pages/market.astro` (new), and a nav link in `Base.astro`.
- Data ownership: web reads `results/`.
- Deployment: unchanged
- API versioning: not applicable

## Component Paths
- apps/web/
- docs/
- README.md
- product.yml

## Scope
- In: figures, chart, and page.
- Out: forecasts and per-model trends.
- Deferred: none.

## Assumptions
- Listing ids name the same offer across snapshots (ADR-0017). Impact if wrong: the index compares different offers.

## Risks
- Few matched listings make a step noisy. Likelihood medium, impact low. The table shows the matched count.

## Dependencies
- Upstream: 0000014-price-history
- Downstream: none
- Approved dependencies: none

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - trend-figures | ravintio-implement | Pure library with unit tests |
| REQ-002 - trend-page | ravintio-implement | Build-time page with e2e |

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 02 Jan 2027 @ 05:15 PM UTC
