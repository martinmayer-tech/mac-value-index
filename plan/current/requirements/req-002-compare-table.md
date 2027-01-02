---
title: "Requirement: REQ-002 - compare-table"
summary: "A pure library builds one row per attribute and marks the best cells."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - compare-table

**Feature:** 0000015-compare-listings
**Source:** US-002
**Priority:** must-have

## User Story

As a buyer, I see price, hardware, and scores in columns, with the best in each row marked.

## Functional Requirements
- `compareTable` returns one column per compared listing and rows for price, change, rank, value, capability, benchmarks, memory, storage, LLM class, warranty, condition, and seller.
- Each numeric row names its best cells: lowest price and rank, highest for the rest. A tie marks every tied cell. One column marks nothing.

## Acceptance Criteria
- [ ] AC-1: Rows and best cells
  - Given 3 fixture listings
  - When `compareTable` runs
  - Then the price row marks the cheapest, and the value row marks the highest value score
- [ ] AC-2: Single column
  - Given 1 listing
  - When `compareTable` runs
  - Then no cell is marked best

## Dependencies
- REQ-001
