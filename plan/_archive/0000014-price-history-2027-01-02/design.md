# Design - 0000014-price-history

## Feature
- Problem: readers cannot tell whether a price is good compared with its past.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000013-fresh-data-2027-01-02/`)
- Feature ID: 0000014-price-history
- Discovery: see `plan/current/discovery.md`
- Version: `0.8.0` (minor bump from `0.7.0`)

## Product Layer
- User stories:
  - US-001: As a buyer, I see each listing's change since the last snapshot, so that I spot price drops.
  - US-002: As a buyer, I filter to price drops and sort by the largest drop.
  - US-003: As a buyer, I see a listing's price in every snapshot, so that I judge whether to wait.
  - US-004: As a buyer, I see when a listing is at its lowest price seen.
- Acceptance criteria confirmed: 4
- Constraints: north star Limits. No contract change. No client JavaScript outside the island.
- Integrations: none

## Architecture Layer
- Latency target: not applicable (static site)
- Availability target: not applicable
- Scalability target: history grows by one price per listing per week
- Security: no new input beyond one URL key
- Data privacy: no regulated data, no PII
- Observability: not applicable
- Cost boundary: zero new cost

## Engineering Layer
- Stack: TypeScript 6 / Node.js 22 / pnpm / Astro / Preact / Vitest / Playwright / Build target: ci-only
- Components:
  - `apps/web/src/lib/price-history.ts` (new): `priceSeries` aligns each listing's price with the snapshot dates. `priceSummary` gives the status, the change, the previous price, the lowest price and its date, and the first-seen date.
  - `ranking-data.ts`: `RankingData.historyDates` and `RankingRow.priceHistory`, a price or null per date.
  - `view-state.ts`: sort key `change` and the filter `priceDropsOnly` (URL `drop=1`).
  - `FindMac.tsx`: a Change column, a "Lowest seen" flag, the drops checkbox, and the history list in the details row.
  - `index.astro`: the top 10 marks drops and lowest prices.
- Data ownership: backend owns `results/`. Web reads only.
- Deployment: unchanged
- API versioning: no contract change

## Component Paths
- apps/web/
- docs/
- README.md
- product.yml

## Scope
- In: the web library, the find island, and the home page.
- Out: backend, contracts, and charts.
- Deferred: none.

## Assumptions
- Listing ids stay stable while seller, model, chip, memory, storage, and condition stay the same. Impact if wrong: a relisted offer shows as new.

## Risks
- The island props grow with each snapshot. Likelihood low, impact low. One number per listing per snapshot.

## Dependencies
- Upstream: 0000013-fresh-data
- Downstream: 0000016-configuration-pages, 0000017-price-drop-feed
- Approved dependencies: none

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - price-summary | ravintio-implement | Pure library with unit tests |
| REQ-002 - change-column | ravintio-implement | Island and view state |
| REQ-003 - history-details | ravintio-implement | Island details row |
| REQ-004 - lowest-seen | ravintio-implement | Island and home page |

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 02 Jan 2027 @ 08:00 AM UTC
