---
title: "Risk Register - device-model-contract"
summary: "Risks and logged assumptions for the device model run."
status: "active"
version: "0.1.0"
---
# Risk Register - device-model-contract

**Feature:** 0000001-device-model-contract

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | New listing fields change the key order or content of `results.json`, and the determinism check fails | medium | low | Commit the regenerated `results/2026-12-06/` in the same PR | open |
| R-002 | technical | A ranking entry changes because the listing id hash picks up the new fields | low | high | The id hash keeps its input list. A test pins a known id | open |
| R-003 | technical | The web fixture results under `apps/web/test/fixtures/` fail type checks with the new fields | medium | low | Schema defaults fill the fields on parse. `pnpm typecheck` runs in P2 | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | The site reads result listings only through the schema | The site build fails and needs a type fix | open |
