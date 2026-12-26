# Design - 0000011-pc-listing-model

## Feature
- Problem: a listing can name only an Apple chip, so no PC can enter a snapshot or a ranking.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000010-opencl-gpu-metric-2026-12-26/`)
- Feature ID: 0000011-pc-listing-model
- Discovery: see `plan/current/discovery.md`
- Version: `0.5.0` (minor bump from `0.4.0`)

## Product Layer
- User stories:
  - US-001: As a maintainer, I record a PC listing's CPU and GPU by part id, so that its scores come from the sourced parts table.
  - US-002: As a reader, I see PC listings ranked beside Macs on one scale, so that I compare value across platforms.
  - US-003: As a maintainer, I get a clear build error for PC rows the site cannot show yet, so that no page shows wrong figures.
- Acceptance criteria confirmed: 6
- Constraints: north star Limits. Mac-only snapshots stay byte-identical. No estimated benchmark or bandwidth. No new dependency.
- Integrations: none new

## Architecture Layer
- Latency target: not applicable (batch CLI and static site)
- Availability target: not applicable
- Scalability target: unchanged
- Security: no new input path
- Data privacy: no regulated data, no PII
- Observability: standard defaults
- Cost boundary: zero new cost

## Engineering Layer
- Stack: TypeScript 6 / Node.js 22 / pnpm / zod / Astro / Vitest / Build target: ci-only
- Components:
  - contracts: `chipId` nullable, optional `cpuId` and `gpuId` on listings. A shared hardware rule: a Mac names a chip, any other class names both parts. Result listings: `chip` nullable, optional `parts`. Results: optional `pcParts` with the parts used and their sources. Optional fields stay absent for Macs, so Mac results keep their bytes.
  - scoring: `memoryBandwidthGbPerSec` may be null. Then the GPU-and-bandwidth share is the normalised GPU score alone (ADR-0012).
  - backend: a neutral hardware view per listing, from a chip or from parts. `score` reads `data/pc-parts.json` when it exists. Names, the report, and the CSV handle PC rows.
  - web: `loadSnapshots` throws a clear error for a listing without a chip.
- Data ownership: backend owns `data/pc-parts.json` and `results/`. Web reads results only.
- Deployment: unchanged
- API versioning: additive fields, `schemaVersion` stays 1 (M-005)

## Component Paths
- packages/contracts/
- packages/scoring/
- apps/backend/
- apps/web/
- docs/
- README.md
- product.yml
- package.json
- ravintio-north-star/

## Scope
- In: PC hardware fields, PC scoring, PC names in reports, site guard.
- Out: PC sources, site rendering of PC rows, server metrics, VRAM.
- Deferred: PC new-versus-refurbished comparison.

## Assumptions
- No vetted source states a PC laptop's memory bandwidth. Impact if wrong: ADR-0012 can switch PCs to the full split later.

## Risks
- A PC outscores every Mac on a metric and moves Mac normalised scores in a mixed snapshot. Likelihood high, impact medium. This is the purpose of the index. ADR-0012 records it. Mac-only snapshots do not change.
- The GPU-only share favours PCs over Macs with low bandwidth. Likelihood medium, impact medium. ADR-0012 and the methodology page state it.

## Dependencies
- Upstream: 0000010-opencl-gpu-metric, 0000002-cross-platform-benchmarks
- Downstream: 0000004-site-class-filter, 0000003-pc-laptop-first-source
- Approved dependencies: none

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - pc-hardware-fields | ravintio-implement | Schema with fixture tests |
| REQ-002 - gpu-only-share | ravintio-implement | Pure function with unit tests |
| REQ-003 - pc-scoring | ravintio-implement | Results builder, reports, golden check |
| REQ-004 - site-pc-guard | ravintio-implement | Loader error with a fixture test |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 26 Dec 2026 @ 04:06 PM UTC
