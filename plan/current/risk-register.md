---
title: "Risk Register - pc-listing-model"
summary: "Risks and logged assumptions for the PC listing model run."
status: "active"
version: "0.1.0"
---
# Risk Register - pc-listing-model

**Feature:** 0000011-pc-listing-model

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | product | A PC sets a new best and moves Mac normalised scores in a mixed snapshot | high | medium | ADR-0012 records it. Mac-only snapshots keep their bytes | open |
| R-002 | product | The GPU-only share favours PCs over Macs with low bandwidth | medium | medium | ADR-0012 records it. The methodology page states it from row 5 | open |
| R-003 | technical | Mac result bytes change through a new key | medium | high | Optional fields, not defaults. Golden and determinism checks | open |
| R-004 | technical | Site code reads `chip` on a PC row | medium | high | The loader refuses PC rows until row 5 | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | No vetted source states a PC laptop's memory bandwidth | ADR-0012 can move PCs to the full split |
