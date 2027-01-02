---
title: "Risk Register - watchlist"
summary: "Risks and logged assumptions for the watchlist run."
status: "active"
version: "0.1.0"
---
# Risk Register - watchlist

**Feature:** 0000020-watchlist

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | input | Stored text holds anything another script wrote | low | low | Parse through a guard that keeps hex ids only | open |
| R-002 | storage | Local storage throws in some private modes | medium | low | Keep the list for the visit and show a note | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | 50 ids cover a shortlist | A reader hits the cap |
