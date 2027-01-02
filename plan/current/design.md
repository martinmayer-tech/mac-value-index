# Design - 0000020-watchlist

## Feature
- Problem: readers cannot keep a list of listings to follow.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000019-saving-vs-new-2027-01-02/`)
- Feature ID: 0000020-watchlist
- Discovery: see `plan/current/discovery.md`
- Version: `0.14.0` (minor bump from `0.13.0`)

## Product Layer
- User stories:
  - US-001: As a buyer, I keep a list of listings in my browser.
  - US-002: As a buyer, I watch a row, filter to watched rows, and see watched drops.
- Acceptance criteria confirmed: 2
- Constraints: north star Limits. Client script stays inside the island. No server.
- Integrations: none

## Architecture Layer
- Latency target: not applicable
- Availability target: not applicable
- Scalability target: 50 watched ids
- Security: stored text parses through a guard. Nothing leaves the browser
- Data privacy: the list stays in the reader's browser. No PII
- Observability: not applicable
- Cost boundary: zero new cost

## Engineering Layer
- Stack: TypeScript 6 / Node.js 22 / pnpm / Astro / Preact / Vitest / Playwright / Build target: ci-only
- Components:
  - `apps/web/src/lib/watchlist.ts` (new): `parseWatchlist`, `toggleWatch`, and `watchSummary`.
  - `apps/web/src/components/FindMac.tsx`: the Watch toggle, the filter, and the status line.
- Data ownership: web owns the browser store. Backend data stays read-only.
- Deployment: unchanged
- API versioning: the store key carries `v1`

## Component Paths
- apps/web/
- docs/
- README.md
- product.yml

## Scope
- In: the store library and the island controls.
- Out: sync and alerts.
- Deferred: none.

## Assumptions
- 50 ids cover a shortlist. Impact if wrong: a reader hits the cap.

## Risks
- The hydration order shows unwatched toggles for a moment. Likelihood high, impact low.

## Dependencies
- Upstream: 0000014-price-history
- Downstream: none
- Approved dependencies: none

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - watch-store | ravintio-implement | Pure library with unit tests |
| REQ-002 - watch-controls | ravintio-implement | Island UI with e2e |

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 02 Jan 2027 @ 04:37 PM UTC
