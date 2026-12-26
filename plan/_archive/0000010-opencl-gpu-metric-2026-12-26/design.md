# Design - 0000010-opencl-gpu-metric

## Feature
- Problem: Macs rank on Geekbench 6 Metal, which no PC GPU reports, so Mac and PC GPU scores cannot compare.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000002-cross-platform-benchmarks-2026-12-26/`)
- Feature ID: 0000010-opencl-gpu-metric
- Discovery: see `plan/current/discovery.md`
- Version: `0.4.0` (minor bump from `0.3.0`)

## Product Layer
- User stories:
  - US-001: As a maintainer, I store a sourced OpenCL score for every Mac chip, so that Macs and PCs share a GPU API.
  - US-002: As a reader, I see rankings whose GPU share uses OpenCL, so that Mac and PC GPU scores compare.
  - US-003: As a reader, I see which GPU API each snapshot used, so that I read old and new scores right.
- Acceptance criteria confirmed: 5
- Constraints: north star Limits. Mac scores change, and ADR-0010 records why. No profile key rename. No new dependency.
- Integrations: Notebookcheck (read only, the pages `pnpm backend chips` already reads), EveryMac (unchanged)

## Architecture Layer
- Latency target: not applicable (batch CLI and static site)
- Availability target: not applicable
- Scalability target: unchanged
- Security: no new input path. The parser treats page HTML as untrusted, as before.
- Data privacy: no regulated data, no PII
- Observability: standard defaults
- Cost boundary: zero new cost

## Engineering Layer
- Stack: TypeScript 6 / Node.js 22 / pnpm / zod / Astro / Vitest / Build target: ci-only
- Components:
  - contracts: `geekbench.openCl` on chips, `openCl` on result listing chips, `gpuBenchmark` on results. Each defaults for older files.
  - scoring: the GPU input becomes `gpu`.
  - backend: the chips command reads OpenCL. Scoring, reports, and CSV use OpenCL.
  - web: scores and labels follow `gpuBenchmark`.
- Data ownership: backend owns `data/chips.json` and `results/`. Web reads results only.
- Deployment: unchanged
- API versioning: additive fields with defaults, `schemaVersion` stays 1

## Component Paths
- packages/contracts/
- packages/scoring/
- apps/backend/
- apps/web/
- data/
- results/
- profiles/
- docs/
- README.md
- product.yml

## Scope
- In: OpenCL data, OpenCL scoring, labels, refreshed chips and latest results.
- Out: PC listings, site class filter, profile key rename.
- Deferred: none.

## Assumptions
- Notebookcheck keeps OpenCL on the Apple GPU pages. Impact if wrong: Mac listings drop out of GPU-weighted rankings.

## Risks
- The refresh changes figures beyond OpenCL, such as the M6 Metal average. Likelihood high, impact low. The verification report lists every changed figure.
- Golden and e2e tests pin Mac numbers. Likelihood high, impact low. ADR-0010 covers the update.

## Dependencies
- Upstream: 0000002-cross-platform-benchmarks
- Downstream: 0000003-pc-laptop-first-source
- Approved dependencies: none

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - opencl-fields | ravintio-implement | Schema with fixture tests |
| REQ-002 - chips-opencl | ravintio-implement | Parser and builder with recorded-page tests |
| REQ-003 - opencl-scoring | ravintio-implement | Scoring, reports, golden update |
| REQ-004 - site-gpu-labels | ravintio-implement | Site labels and custom scoring with e2e |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 26 Dec 2026 @ 03:26 PM UTC
