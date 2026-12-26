---
title: "Risk Register - opencl-gpu-metric"
summary: "Risks and logged assumptions for the OpenCL run."
status: "active"
version: "0.1.0"
---
# Risk Register - opencl-gpu-metric

**Feature:** 0000010-opencl-gpu-metric

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | product | Published Mac scores and ranks change | high | medium | ADR-0010 states the reason. The verification report lists rank moves | open |
| R-002 | technical | The site rescoring uses Metal while the backend uses OpenCL | medium | high | One `gpu` field feeds both. An e2e test compares orders | open |
| R-003 | technical | Old report pages break on new fields | low | medium | Defaults on every new field. The site build covers all three snapshots | open |
| R-004 | data | The refresh changes figures beyond OpenCL | high | low | The verification report lists every changed figure | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Notebookcheck keeps OpenCL on Apple GPU pages | Mac listings drop out of GPU-weighted rankings |
