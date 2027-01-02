---
title: "Risk Register - configuration-pages"
summary: "Risks and logged assumptions for the listing page run."
status: "active"
version: "0.1.0"
---
# Risk Register - configuration-pages

**Feature:** 0000016-configuration-pages

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | build | 240 more pages slow the build and site checks | low | low | Measure the build time | open |
| R-002 | links | A bookmarked listing leaves the snapshot | high | low | The 404 page links to the find page | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The build stays under 60 s | Slower CI |
