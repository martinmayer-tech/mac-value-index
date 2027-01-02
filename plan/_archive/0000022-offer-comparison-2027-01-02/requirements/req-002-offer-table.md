---
title: "Requirement: REQ-002 - offer-table"
summary: "The listing page lists every offer for its configuration."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - offer-table

**Feature:** 0000022-offer-comparison
**Source:** US-002
**Priority:** must-have

## User Story

As a buyer, I compare price, seller, condition, and warranty, and open another offer.

## Functional Requirements
- The listing page shows "Offers for this configuration" when `offersFor` returns offers.
- Columns: price, difference from this offer, seller, condition with grade, warranty, and offer.
- The current offer reads "This offer". Each other offer links to its listing page.

## Acceptance Criteria
- [ ] AC-1: Twin offers
  - Given the fixture's refurbished twin at £1,269 and its new twin at £1,499
  - When the reader opens the refurbished twin's page
  - Then the table lists 2 offers, the twin first as "This offer", and the new offer reads "£230 more" with a link
- [ ] AC-2: Single offer and accessibility
  - Given a listing alone in its configuration
  - When its page loads
  - Then no offers table shows, and axe finds no violation on the twin's page

## Dependencies
- REQ-001
