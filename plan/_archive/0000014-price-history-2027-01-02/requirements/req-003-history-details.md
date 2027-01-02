---
title: "Requirement: REQ-003 - history-details"
summary: "The details row lists a listing's price in every snapshot."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-003 - history-details

**Feature:** 0000014-price-history
**Source:** US-003
**Priority:** must-have

## User Story

As a buyer, I see a listing's price in every snapshot, so that I judge whether to wait.

## Functional Requirements
- The details row lists each snapshot date with the price, or "Not listed".
- It states the lowest price seen and its date.

## Acceptance Criteria
- [ ] AC-1: History list
  - Given a listing that dropped between the two fixture snapshots
  - When the reader opens its details
  - Then the row lists both dates with both prices, and the lowest price

## Dependencies
- REQ-001
