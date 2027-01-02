---
title: "Risk Register - offer comparison"
summary: "Risks and logged assumptions for the offer comparison run."
status: "active"
version: "0.1.0"
---
# Risk Register - offer comparison

**Feature:** 0000022-offer-comparison

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | integrity | A colour or layout differs inside a group | medium | low | Each row links to its own offer | open |
| R-002 | determinism | Equal prices could reorder between builds | medium | low | Sort by seller, then id | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Model, chip, RAM, and SSD name a configuration | 2 different machines share a group |
