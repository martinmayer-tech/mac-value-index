---
title: "Requirement: REQ-004 - pc-custom-scoring"
summary: "Custom weights in the find island score PC rows the same way the backend does."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-004 - pc-custom-scoring

**Feature:** 0000004-site-class-filter
**Source:** US-003
**Priority:** must-have

## User Story

As a reader, I filter the rankings by device class and OS, so that I compare only what I would buy.

## Functional Requirements
- Custom scoring passes a null bandwidth for a PC row, so the GPU fills the share (ADR-0012).
- A Mac row with no bandwidth still drops out, as before.

## Acceptance Criteria
- [ ] AC-1: Same ranks
  - Given a mixed fixture
  - When custom weights equal each profile's weights
  - Then every rank matches the published rank, PC rows included

## Dependencies
- REQ-001
