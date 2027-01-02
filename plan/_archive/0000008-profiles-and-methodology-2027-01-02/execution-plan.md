# Execution Plan - profiles-and-methodology

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000008-profiles-and-methodology
**Version:** 0.12.0
**Status:** active

## System today

3 profiles rank Macs. The methodology page describes Macs only.

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-homelab-profile.md](requirements/req-001-homelab-profile.md) | Homelab profile |
| [req-002-cross-platform-methodology.md](requirements/req-002-cross-platform-methodology.md) | Methodology copy |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Results | Existing profiles | Byte-identical | JSON comparison per profile |

## API Summary

No API change.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `/find/?profile=homelab` | Homelab ranking | profiles-and-methodology |

## Data Model Summary

No contract change.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Profile | backend | `id` | One ranking per snapshot |

## Component Interactions

```mermaid
flowchart LR
    A[profiles/homelab.yaml] --> B[backend score] --> C[results/2027-01-02]
    C --> D[find page]
    E[methodology page] --> F[reader]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New profile | `apps/backend/src/profiles.test.ts` (new) | U1 |
| New copy | `apps/web/e2e/site.spec.ts` | U2 |
| Path move | none found | none |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `profiles/cpu-heavy.yaml` | 3fda7a8 | U1 |
| `apps/web/src/pages/methodology.astro` | 3fda7a8 | U2 |
| `docs/`, `README.md` | 3fda7a8 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | `profiles/`, `results/`, `apps/backend/src/` | 1 | U2 reads its results | `results/` |
| U2 | U1 | `apps/web/src/pages/` | 2 | The page reads the re-scored results | none |
| U3 | U1, U2 | `docs/`, `README.md` | 3 | Documents the build | none |

U3 is the living docs unit.

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | A homelab host reserves 8 GB of RAM and 100 GB of SSD | The homelab ranking shifts |

## Open Questions

None.
