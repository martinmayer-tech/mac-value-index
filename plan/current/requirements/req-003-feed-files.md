---
title: "Requirement: REQ-003 - feed-files"
summary: "The build writes the feed and the JSON file, and each page links the feed."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-003 - feed-files

**Feature:** 0000017-price-drop-feed
**Source:** US-002, US-003
**Priority:** must-have

## User Story

As a reader or script author, I find and read the feed files.

## Functional Requirements
- The build writes `/feed.xml` and `/price-drops.json`.
- Each page head carries an alternate link to the feed. The footer links both files.

## Acceptance Criteria
- [ ] AC-1: Files
  - Given the fixture build
  - When the reader fetches both files
  - Then the feed holds 1 entry per fixture entry, and the JSON lists the same ids
- [ ] AC-2: Links
  - Given the home page
  - When the reader reads the head and footer
  - Then the head links the feed as Atom, and the footer links both files

## Dependencies
- REQ-001, REQ-002
