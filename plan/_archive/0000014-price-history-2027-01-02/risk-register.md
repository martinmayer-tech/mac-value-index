---
title: "Risk Register - price-history"
summary: "Risks and logged assumptions for the price history run."
status: "active"
version: "0.1.0"
---
# Risk Register - price-history

**Feature:** 0000014-price-history

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | performance | Island props grow each week | low | low | One number per listing per snapshot | open |
| R-002 | data | A seller renames a listing, so its id changes | medium | low | The row reads "New", which is true for that id | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Listing ids stay stable while the hashed fields stay the same | A relisted offer shows as new |
