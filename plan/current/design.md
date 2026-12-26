# Design - 0000002-cross-platform-benchmarks

## Feature
- Problem: PC listings have no CPU or GPU scores from the benchmark family that Macs use.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000001-device-model-contract-2026-12-26/`)
- Feature ID: 0000002-cross-platform-benchmarks
- Discovery: see `plan/current/discovery.md`
- Version: `0.3.0` (minor bump from `0.2.0`)

## Product Layer
- User stories:
  - US-001: As a maintainer, I store PC CPU and GPU scores in a validated file, so that PC listings can point at them.
  - US-002: As a maintainer, I rebuild the parts table from Notebookcheck with one command, so that scores stay current and sourced.
- Acceptance criteria confirmed: 5
- Constraints: north star Limits. No Mac score change. No new dependency. Notebookcheck only, through the existing `HttpClient`.
- Integrations: Notebookcheck (read only, public pages)

## Architecture Layer
- Latency target: not applicable (batch CLI)
- Availability target: not applicable
- Scalability target: up to 200 parts per run at the client's rate limit
- Security: no auth. Public benchmark data. The backend treats page HTML as untrusted input. `cheerio` parses it and zod validates it.
- Data privacy: no regulated data, no PII
- Observability: standard defaults (warnings and a summary line on stderr)
- Cost boundary: zero new cost

## Engineering Layer
- Stack: TypeScript 6 / Node.js 22 / pnpm / zod / `cheerio` / Vitest / Build target: ci-only
- Components:
  - contracts: gains `pcPartsFileSchema` and `pcPartsWantedSchema`.
  - backend: gains a Notebookcheck part parser, a collector, and the `parts` command. `validate` checks both files.
- Data ownership: backend writes `data/pc-parts.json`. Humans write `data/pc-parts-wanted.yaml` (ADR-0008).
- Deployment: unchanged
- API versioning: new files start at `schemaVersion: 1`

## Component Paths
- packages/contracts/
- apps/backend/
- data/
- results/
- product.yml
- docs/quirks.md

## Scope
- In: both schemas, the parser, the collector, the `parts` command, `validate` support, a seeded wanted list, and the first real parts file.
- Out: scoring changes, OpenCL for Apple chips, server CPUs.
- Deferred: part discovery from listings. Row 3 adds parts as its source needs them.

## Assumptions
- Notebookcheck keeps the markup the current Metal parser reads. Impact if wrong: the parser returns null scores and the coverage NFR fails.

## Risks
- Notebookcheck mixes Geekbench 6 and 7 results. Likelihood medium, impact high. The parser accepts Geekbench 6 headings only, as the Metal parser does.
- A part page holds several Geekbench 6 point releases. Likelihood high, impact low. The parser takes the newest 6.x block.

## Dependencies
- Upstream: 0000001-device-model-contract
- Downstream: rows 3, 6, and 7
- Approved dependencies: none

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - pc-parts-schema | ravintio-implement | Schema with fixture tests |
| REQ-002 - notebookcheck-part-parser | ravintio-implement | Parser with recorded-response tests |
| REQ-003 - parts-command | ravintio-implement | CLI command and real data |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 26 Dec 2026 @ 02:46 PM UTC
