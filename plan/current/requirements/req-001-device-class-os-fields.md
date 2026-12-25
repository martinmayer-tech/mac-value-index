---
title: "Requirement: REQ-001 - device-class-os-fields"
summary: "Listings carry a device class and an operating system."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - device-class-os-fields

**Feature:** 0000001-device-model-contract
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I tag each listing with a device class and an OS, so that the index can hold PCs and servers later.

## Functional Requirements
- `@mvi/contracts/constants` exports `DEVICE_CLASSES` as `mac`, `laptop-pc`, `desktop-pc`, and `server`.
- `@mvi/contracts/constants` exports `OPERATING_SYSTEMS` as `macos`, `windows`, `linux`, and `none`.
- `listingSchema` holds `deviceClass` and `os`. On input, a missing `deviceClass` becomes `mac`. A missing `os` becomes `macos`.
- `schemaVersion` stays 1.

## Acceptance Criteria
- [ ] AC-1: Defaults for older listings
  - Given a listing object with no `deviceClass` and no `os`
  - When `listingSchema` parses it
  - Then the result holds `deviceClass: "mac"` and `os: "macos"`
- [ ] AC-2: Unknown values fail
  - Given a listing with `deviceClass: "phone"` or `os: "beos"`
  - When `listingSchema` parses it
  - Then parsing fails with an issue at path `deviceClass` or `os`
- [ ] AC-3: Committed data still validates
  - Given every committed file under `data/` and `results/`
  - When `pnpm backend validate` runs
  - Then it exits 0

## Dependencies
- None
