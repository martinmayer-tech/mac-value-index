# Execution Plan - fresh-data

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000013-fresh-data
**Version:** 0.7.0
**Status:** active

## System today

The weekly run pushes a research branch, then fails to open its pull request. The site shows 2026-12-06 prices. Only the home page warns about age, after 14 days.

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-research-failure-message.md](requirements/req-001-research-failure-message.md) | Name the blocking setting |
| [req-002-data-age.md](requirements/req-002-data-age.md) | Data age on every page |
| [req-003-current-snapshot.md](requirements/req-003-current-snapshot.md) | Ship two real snapshots |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Provenance | Every listing has a source and date | 100% | `validate` |
| NFR-002 | Determinism | Re-scoring the latest snapshot changes nothing | No diff | CI |

## API Summary

No API change.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | fresh-data |

## Data Model Summary

No contract change.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Listing snapshot | backend | `snapshotDate` | Results per date |

## Component Interactions

```mermaid
flowchart LR
    A[research workflow] --> B[research branch]
    B --> C[pull request]
    C --> D[main]
    D --> E[site]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Workflow job edit | `apps/backend/src/cli/research-workflow.test.ts` (new) | U1 |
| Output change: footer | `apps/web/e2e/site.spec.ts` | U2 |
| Output change: latest snapshot | `apps/web/e2e/site.spec.ts` runs on the fixture, unchanged | U3 |
| Path move | none found | none |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `.github/workflows/research.yml` | b5e3644 | U1 |
| `apps/web/src/layouts/Base.astro` | e5d65c2 | U2 |
| `apps/web/src/pages/index.astro` | 3552753 | U2 |
| `docs/`, `README.md` | e5d65c2 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `.github/workflows/`, `apps/backend/src/cli/` | 1 | none | none |
| U2 | none | `apps/web/src/`, `apps/web/e2e/` | 1 | none | `apps/web/dist/` |
| U3 | none | `data/`, `results/` | 1 | The collection runs in the background | network |
| U4 | U1, U2, U3 | `docs/`, `README.md` | 2 | Documents what U1 to U3 built | none |

U4 is the living docs unit.

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The human can change the repository setting | Each weekly pull request needs a person |

## Open Questions

None.
