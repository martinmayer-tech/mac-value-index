---
title: "Requirement: REQ-002 - atom-feed"
summary: "A pure function renders the entries as an Atom 1.0 feed."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - atom-feed

**Feature:** 0000017-price-drop-feed
**Source:** US-002
**Priority:** must-have

## User Story

As a reader, I subscribe in a feed reader.

## Functional Requirements
- `renderAtom` returns an Atom 1.0 document with the feed id, title, updated time, self link, and author.
- Each entry has an id, title, updated time, link to its listing page, and summary.
- All text escapes XML.

## Acceptance Criteria
- [ ] AC-1: Required elements
  - Given the fixture entries
  - When the feed renders and an XML parser reads it
  - Then the feed and each entry carry the required elements, and each link is absolute
- [ ] AC-2: Escaping
  - Given a model name with `&` and `<`
  - When the feed renders
  - Then the parser reads it without error and returns the name unchanged

## Dependencies
- REQ-001
