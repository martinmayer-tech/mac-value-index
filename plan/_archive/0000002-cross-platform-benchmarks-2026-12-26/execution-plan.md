# Execution Plan - cross-platform-benchmarks

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000002-cross-platform-benchmarks
**Version:** 0.3.0
**Status:** active

## System today

`data/chips.json` holds Apple chips only, built by `pnpm backend chips` from EveryMac and Notebookcheck Metal pages. Listings carry `deviceClass` and `os` (row 1). No PC part has a score. This run adds a separate PC parts table and changes no scoring code.

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-pc-parts-schema.md](requirements/req-001-pc-parts-schema.md) | Schemas for the parts table and the wanted list |
| [req-002-notebookcheck-part-parser.md](requirements/req-002-notebookcheck-part-parser.md) | CPU and GPU page parsers |
| [req-003-parts-command.md](requirements/req-003-parts-command.md) | `pnpm backend parts` and validation |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Politeness | Request rate to Notebookcheck | At most 1 per second | Existing `HttpClient` limit |
| NFR-002 | Coverage | Seeded parts with a Geekbench 6 score | At least 90% | Command summary line |
| NFR-003 | Reliability | Deterministic output | Byte-identical file for the same pages | Unit test on recorded pages |
| NFR-004 | Security | No new dependency or host | Zero added | `pnpm-lock.yaml` diff, allowlist |

## API Summary

No HTTP API. New module exports and one CLI command.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| module | `@mvi/contracts` `pcPartsFileSchema`, `pcPartsWantedSchema` | Parts schemas | cross-platform-benchmarks |
| CLI | `pnpm backend parts [--date <YYYY-MM-DD>]` | Rebuild `data/pc-parts.json` | cross-platform-benchmarks |

## Data Model Summary

The full schema is in `apps/backend/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| PC CPU | backend | `id`, `singleCore`, `multiCore`, `sourceUrl` | Later PC listings point at `id` |
| PC GPU | backend | `id`, `openCl`, `sourceUrl` | Later PC listings point at `id` |
| Wanted part | humans | `id`, `url` | One per parts table entry |

## Component Interactions

```mermaid
flowchart LR
    A[data/pc-parts-wanted.yaml] --> B[parts command]
    C[Notebookcheck pages] -->|HttpClient| B
    B --> D[data/pc-parts.json]
    D --> E[validate]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Schema change: new parts schemas | `packages/contracts/src/contracts.test.ts` | U1 |
| Public interface change: new CLI command | `apps/backend/src/cli/cli.test.ts` | U3 |
| Output change: `validate` file count | `apps/backend/src/cli/cli.test.ts` | U3 |
| New test file | `vitest.config.ts` picks up `apps/backend/src/parts/parts.test.ts` | U2 |
| Path move | none found | none |
| Workflow job edit | none found | none |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `packages/contracts/src/pc-parts.ts` | new | U1 |
| `packages/contracts/src/index.ts` | 082384c | U1 |
| `packages/contracts/src/contracts.test.ts` | 8f9ade6 | U1 |
| `apps/backend/src/parts/notebookcheck-parts.ts` | new | U2 |
| `apps/backend/src/parts/parts.test.ts` | new | U2 |
| `apps/backend/test/fixtures/notebookcheck-parts/` | new | U2 |
| `apps/backend/src/parts/collect-parts.ts` | new | U3 |
| `apps/backend/src/cli/commands.ts` | a161d21 | U3 |
| `apps/backend/src/cli/validate.ts` | fd1c03a | U3 |
| `apps/backend/src/io/files.ts` | a161d21 | U3 |
| `apps/backend/src/cli/cli.test.ts` | 8f9ade6 | U3 |
| `data/pc-parts-wanted.yaml` | new | U3 |
| `data/pc-parts.json` | new | U3 |
| `apps/backend/docs/data-contract.md` | 8f9ade6 | U4 |
| `docs/mac-value-index-backend.md` | 8f9ade6 | U4 |
| `docs/source-proposal.md` | cd02563 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `packages/contracts/src/` | 1 | Every other unit imports the schemas | `packages/contracts/dist/` |
| U2 | U1 | `apps/backend/src/parts/`, `apps/backend/test/fixtures/notebookcheck-parts/` | 2 | Needs the schema types from U1 | `apps/backend/dist/` |
| U3 | U2 | `apps/backend/src/cli/`, `apps/backend/src/io/`, `apps/backend/src/parts/collect-parts.ts`, `data/` | 3 | Needs the parsers from U2 | `apps/backend/dist/` |
| U4 | U3 | `docs/`, `apps/backend/docs/` | 4 | Documents the command and real coverage from U3 | none |

U4 is the living docs unit.

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | CPU pages share the GPU page markup | The CPU parser needs its own selectors |

## Open Questions

None.
