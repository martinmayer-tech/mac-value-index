# Design - 0000013-fresh-data

## Feature
- Problem: the site shows 2026-12-06 prices, because the weekly run cannot open its pull request.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000004-site-class-filter-2026-12-26/`)
- Feature ID: 0000013-fresh-data
- Discovery: see `plan/current/discovery.md`
- Version: `0.7.0` (minor bump from `0.6.0`)

## Product Layer
- User stories:
  - US-001: As the maintainer, I see which setting blocks the weekly pull request, so that I fix it in one step.
  - US-002: As a reader, I see the collection date on every page, so that I judge how current the prices are.
  - US-003: As a reader, I see prices from this week, so that the picks are still on sale.
- Acceptance criteria confirmed: 4
- Constraints: north star Limits. No client JavaScript for the data age. No repository setting change by the agent.
- Integrations: none

## Architecture Layer
- Latency target: not applicable (static site)
- Availability target: not applicable
- Scalability target: unchanged
- Security: the workflow keeps its token permissions
- Data privacy: no regulated data, no PII
- Observability: job summary and tracking issue
- Cost boundary: zero new cost

## Engineering Layer
- Stack: TypeScript 6 / Node.js 22 / pnpm / Astro / Vitest / Playwright / GitHub Actions / Build target: ci-only
- Components:
  - research workflow: if `gh pr create` fails, write an error and job summary that name the setting and link `compare/main...research/{date}`, then exit 1.
  - web `Base.astro`: the footer states the collection date when a page has one.
  - web `index.astro`: the stale notice shows after 8 days.
  - data: `data/listings/2026-12-28.json`, `data/listings/2027-01-02.json`, and their results.
- Data ownership: backend owns `data/listings/` and `results/`. Web reads only.
- Deployment: unchanged
- API versioning: no contract change

## Component Paths
- .github/workflows/
- apps/backend/
- apps/web/
- data/
- results/
- docs/
- README.md
- product.yml
- pnpm-workspace.yaml
- pnpm-lock.yaml

## Scope
- In: workflow message, data age, two snapshots.
- Out: repository settings, price history.
- Deferred: none.

## Assumptions
- The human can change the repository setting. Impact if wrong: the weekly run needs a person to open each pull request.

## Risks
- The new snapshot trips an anomaly guard. Likelihood medium, impact medium. The agent reads each guard message and records it.

## Dependencies
- Upstream: 0000004-site-class-filter
- Downstream: 0000014-price-history
- Approved dependencies: none

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - research-failure-message | ravintio-implement | Workflow text with a shell test |
| REQ-002 - data-age | ravintio-implement | Layout change with e2e |
| REQ-003 - current-snapshot | ravintio-implement | Data run with validation |

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 02 Jan 2027 @ 07:11 AM UTC
