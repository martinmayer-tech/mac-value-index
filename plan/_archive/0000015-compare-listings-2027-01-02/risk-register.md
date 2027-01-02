---
title: "Risk Register - compare-listings"
summary: "Risks and logged assumptions for the compare run."
status: "active"
version: "0.1.0"
---
# Risk Register - compare-listings

**Feature:** 0000015-compare-listings

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | performance | A checkbox per row adds DOM to `/find/` | medium | medium | Measure Lighthouse over 5 runs against main | open |
| R-002 | usability | Four columns overflow on a phone | high | low | The panel scrolls sideways inside its own box | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Four columns fit at 1024 px wide | The panel scrolls sideways |
