---
title: "Requirement: REQ-002 - class-threshold"
summary: "The site shows a new device class only once it has 20 listings ranked under the default profile."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - class-threshold

**Feature:** 0000004-site-class-filter
**Source:** US-002
**Priority:** must-have

## User Story

As a reader, I see a class only once it has 20 ranked listings, so that thin data does not mislead me.

## Functional Requirements
- `MIN_CLASS_LISTINGS` is 20. Macs always show.
- `siteResults` counts the listings each class ranks under the default profile.
- A class below the threshold leaves every site page. Ranks keep their published values.
- `hiddenClasses` lists each hidden class with its count. The home and find pages show a note.
- A hidden backend winner gives a fixed conclusion that names the hidden class.

## Acceptance Criteria
- [ ] AC-1: Shown at 20
  - Given a mixed fixture with 20 ranked PC laptops
  - When the loader reads it
  - Then the PC rows stay, and `hiddenClasses` is empty
- [ ] AC-2: Hidden at 19
  - Given the same fixture with one PC fewer
  - When the loader reads it
  - Then no PC listing, ranking entry, or exclusion stays, and `hiddenClasses` names `laptop-pc` with 19
- [ ] AC-3: Hidden winner
  - Given a hidden class that holds the default winner
  - When the loader reads it
  - Then the conclusion names the hidden class, and the winner id is null

## Dependencies
- REQ-001
