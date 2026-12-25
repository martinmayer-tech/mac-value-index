---
title: "Requirement: REQ-002 - adapters-set-device-fields"
summary: "Every Mac adapter sets the device class and OS on its listings."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - adapters-set-device-fields

**Feature:** 0000001-device-model-contract
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I tag each listing with a device class and an OS, so that the index can hold PCs and servers later.

## Functional Requirements
- `rawListingSchema` in the backend requires `deviceClass` and `os`.
- Each of the four Mac adapters sets `deviceClass: "mac"` and `os: "macos"`.
- `normalise` copies both fields onto the listing.
- The listing id hash stays unchanged, so each listing keeps its id.

## Acceptance Criteria
- [ ] AC-1: Adapters emit the fields
  - Given the recorded responses for each Mac adapter
  - When the adapter parses them
  - Then every raw listing holds `deviceClass: "mac"` and `os: "macos"`
- [ ] AC-2: Ids stay stable
  - Given a raw listing with known seller, model, chip, RAM, SSD, and condition
  - When `listingId` hashes it after the change
  - Then the id equals the id from before the change
- [ ] AC-3: Empty source
  - Given an adapter response with zero products
  - When `normalise` runs on it
  - Then it returns an empty listing array

## Dependencies
- REQ-001
