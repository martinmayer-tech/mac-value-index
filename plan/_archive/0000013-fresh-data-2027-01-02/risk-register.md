---
title: "Risk Register - fresh-data"
summary: "Risks and logged assumptions for the fresh data run."
status: "active"
version: "0.1.0"
---
# Risk Register - fresh-data

**Feature:** 0000013-fresh-data

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | data | The new snapshot trips an anomaly guard | medium | medium | Read each guard message and record it | open |
| R-002 | data | A source changed its page and returns no listings | low | high | The run records source status. A failed source shows on the sources page | open |
| R-003 | process | The weekly run keeps failing until an admin changes the setting | high | medium | The error names the setting | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The human can change the repository setting | Each weekly pull request needs a person |
