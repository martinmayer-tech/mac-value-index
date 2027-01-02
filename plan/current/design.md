# Design - 0000017-price-drop-feed

## Feature
- Problem: the site gives readers no alert when a price falls.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000016-configuration-pages-2027-01-02/`)
- Feature ID: 0000017-price-drop-feed
- Discovery: see `plan/current/discovery.md`
- Version: `0.11.0` (minor bump from `0.10.0`)

## Product Layer
- User stories:
  - US-001: As a reader, I get each price drop and each new top 10 pick as one entry.
  - US-002: As a reader, I subscribe in a feed reader.
  - US-003: As a script author, I read the same entries as JSON.
- Acceptance criteria confirmed: 3
- Constraints: north star Limits. No server, no new paid service.
- Integrations: none

## Architecture Layer
- Latency target: not applicable (static files)
- Availability target: not applicable
- Scalability target: one feed per build
- Security: feed text escapes XML
- Data privacy: no regulated data, no PII
- Observability: not applicable
- Cost boundary: zero new cost

## Engineering Layer
- Stack: TypeScript 6 / Node.js 22 / pnpm / Astro / Preact / Vitest / Playwright / Build target: ci-only
- Components:
  - `apps/web/src/lib/price-feed.ts` (new): `feedEntries` and `renderAtom`.
  - `apps/web/src/pages/feed.xml.ts`, `apps/web/src/pages/price-drops.json.ts` (new): build-time endpoints.
  - `apps/web/src/layouts/Base.astro`: the alternate link and a footer link.
- Data ownership: backend owns `results/`. Web reads only.
- Deployment: unchanged
- API versioning: no contract change. The JSON file carries `version: 1`.

## Component Paths
- apps/web/
- docs/
- README.md
- product.yml

## Scope
- In: the feed library, the 2 endpoints, and links.
- Out: email, push, and price rises.
- Deferred: none.

## Assumptions
- Feed readers accept a feed with no entries. Impact if wrong: a reader error on the first snapshot only.

## Risks
- A feed reader shows old entries again after an id change. Likelihood low, impact low.

## Dependencies
- Upstream: 0000014-price-history, 0000016-configuration-pages
- Downstream: none
- Approved dependencies: none

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - feed-entries | ravintio-implement | Pure library with unit tests |
| REQ-002 - atom-feed | ravintio-implement | Pure renderer with unit tests |
| REQ-003 - feed-files | ravintio-implement | Endpoints with e2e |

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 02 Jan 2027 @ 02:41 PM UTC
