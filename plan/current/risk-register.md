---
title: "Risk Register - site-class-filter"
summary: "Risks and logged assumptions for the site class filter run."
status: "active"
version: "0.1.0"
---
# Risk Register - site-class-filter

**Feature:** 0000004-site-class-filter

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | product | Rank gaps confuse a reader while a class is hidden | medium | low | A note names the hidden class | open |
| R-002 | product | The backend winner is in a hidden class | low | medium | A fixed note replaces the conclusion | open |
| R-003 | technical | Custom scoring drops PC rows or disagrees with the backend | medium | high | Null bandwidth for PCs. A test reproduces every rank on a mixed fixture | open |
| R-004 | technical | Mac pages change | low | high | The e2e suite on the Mac fixtures | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The default profile's ranked count measures "scored listings" | A class could show with fewer rows in another profile |
