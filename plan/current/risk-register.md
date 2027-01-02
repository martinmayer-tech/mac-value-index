---
title: "Risk Register - price-drop-feed"
summary: "Risks and logged assumptions for the feed run."
status: "active"
version: "0.1.0"
---
# Risk Register - price-drop-feed

**Feature:** 0000017-price-drop-feed

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | feed | An id change makes readers show old entries again | low | low | Ids join kind, profile, listing, and date only | open |
| R-002 | injection | Seller text breaks the XML | low | medium | Escape every text node. A unit test parses the output | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Feed readers accept an empty feed | A reader error on the first snapshot only |
