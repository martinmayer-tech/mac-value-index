---
title: "Risk Register - market trend"
summary: "Risks and logged assumptions for the market trend run."
status: "active"
version: "0.1.0"
---
# Risk Register - market trend

**Feature:** 0000021-market-trend

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | integrity | A raw median misleads when the mix changes | high | high | Chart the like-for-like index. Label the median as mix-driven | open |
| R-002 | integrity | Few matched listings make a step noisy | medium | low | The table shows the matched count | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Listing ids name the same offer across snapshots | The index compares different offers |
