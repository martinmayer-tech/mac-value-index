# Design - 0000004-site-class-filter

## Feature
- Problem: the site refuses PC rows, and it has no way to filter by device class or OS.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000011-pc-listing-model-2026-12-26/`)
- Feature ID: 0000004-site-class-filter
- Discovery: see `plan/current/discovery.md`
- Version: `0.6.0` (minor bump from `0.5.0`)

## Product Layer
- User stories:
  - US-001: As a reader, I see a PC's CPU and GPU where a Mac shows its chip, so that both classes read alike.
  - US-002: As a reader, I see a class only once it has 20 ranked listings, so that thin data does not mislead me.
  - US-003: As a reader, I filter the rankings by device class and OS, so that I compare only what I would buy.
- Acceptance criteria confirmed: 5
- Constraints: north star Limits. The site computes no new figure. It only hides rows and keeps the published ranks. No new dependency. No client JavaScript outside the island.
- Integrations: none

## Architecture Layer
- Latency target: not applicable (static site)
- Availability target: not applicable
- Scalability target: unchanged
- Security: no new input path. The URL parser accepts known values only.
- Data privacy: no regulated data, no PII
- Observability: standard defaults
- Cost boundary: zero new cost

## Engineering Layer
- Stack: TypeScript 6 / Node.js 22 / pnpm / zod / Astro / Vitest / Playwright / Build target: ci-only
- Components:
  - web, `load-results.ts`: `siteResults` gives every listing a `hardware` view from its chip or its parts. It drops each hidden class from listings, rankings, top 10s, frontiers, price bands, exclusions, sensitivity, and stability. It records `hiddenClasses` with counts. A hidden winner replaces the conclusion with a fixed note.
  - web pages: the winner card, the top 10, the excluded list, and the chart read `hardware`. The home and find pages show the hidden-class note.
  - web island: rows carry `deviceClass` and `os`. View state gains `deviceClass` and `os`, as URL keys `class` and `os`. Custom scoring passes a null bandwidth for PCs.
- Data ownership: backend owns `results/`. Web reads only.
- Deployment: unchanged
- API versioning: no contract change

## Component Paths
- apps/web/
- docs/
- README.md
- product.yml

## Scope
- In: neutral hardware view, class threshold, class and OS filters, PC custom scoring.
- Out: PC sources, site copy, backend report files.
- Deferred: none.

## Assumptions
- The default profile's ranked count is a fair measure of "scored listings". Impact if wrong: a class could show with fewer listings in another profile.

## Risks
- Rank gaps confuse a reader while the site hides a class. Likelihood medium, impact low. The note explains it, and the island already keeps ranks under filters.
- A hidden winner leaves the home page without a backend conclusion. Likelihood low, impact medium. A fixed note says so.

## Dependencies
- Upstream: 0000011-pc-listing-model
- Downstream: 0000003-pc-laptop-first-source
- Approved dependencies: none

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - neutral-hardware-view | ravintio-implement | Loader with fixture tests |
| REQ-002 - class-threshold | ravintio-implement | Loader filtering with fixture tests |
| REQ-003 - class-os-filter | ravintio-implement | View state, island, and e2e |
| REQ-004 - pc-custom-scoring | ravintio-implement | Custom scoring with a mixed fixture |

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 26 Dec 2026 @ 04:45 PM UTC
