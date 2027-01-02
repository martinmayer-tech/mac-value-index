# Design - 0000015-compare-listings

## Feature
- Problem: readers cannot set listings side by side.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000014-price-history-2027-01-02/`)
- Feature ID: 0000015-compare-listings
- Discovery: see `plan/current/discovery.md`
- Version: `0.9.0` (minor bump from `0.8.0`)

## Product Layer
- User stories:
  - US-001: As a buyer, I tick up to four listings to compare.
  - US-002: As a buyer, I see price, hardware, and scores in columns, with the best in each row marked.
  - US-003: As a buyer, I share a link that opens the same comparison.
- Acceptance criteria confirmed: 3
- Constraints: north star Limits. No client JavaScript outside the island.
- Integrations: none

## Architecture Layer
- Latency target: not applicable (static site)
- Availability target: not applicable
- Scalability target: at most 4 columns
- Security: one new URL key, checked against the listing ids
- Data privacy: no regulated data, no PII
- Observability: not applicable
- Cost boundary: zero new cost

## Engineering Layer
- Stack: TypeScript 6 / Node.js 22 / pnpm / Astro / Preact / Vitest / Playwright / Build target: ci-only
- Components:
  - `apps/web/src/lib/compare.ts` (new): `MAX_COMPARE = 4`, `toggleCompare`, and `compareTable`, which returns the columns and one row per attribute with the best cells.
  - `view-state.ts`: `ViewState.compare` and the URL key `cmp`.
  - `FindMac.tsx`: a Compare checkbox per row and a compare panel above the table.
- Data ownership: backend owns `results/`. Web reads only.
- Deployment: unchanged
- API versioning: no contract change

## Component Paths
- apps/web/
- docs/
- README.md
- product.yml

## Scope
- In: the web library, the view state, and the find island.
- Out: backend, contracts, and cross-snapshot compare.
- Deferred: none.

## Assumptions
- Four columns fit at 1024 px wide. Impact if wrong: the panel scrolls sideways.

## Risks
- The panel adds layout work to `/find/`. Likelihood low, impact medium. It renders only once the reader ticks a listing.

## Dependencies
- Upstream: 0000014-price-history
- Downstream: 0000016-configuration-pages
- Approved dependencies: none

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - compare-state | ravintio-implement | View state with unit tests |
| REQ-002 - compare-table | ravintio-implement | Pure library with unit tests |
| REQ-003 - compare-panel | ravintio-implement | Island with e2e |

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 02 Jan 2027 @ 01:31 PM UTC
