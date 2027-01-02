---
title: "Requirement: REQ-002 - cross-platform-methodology"
summary: "The methodology page explains how a PC compares with a Mac, and no copy claims Macs alone."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - cross-platform-methodology

**Feature:** 0000008-profiles-and-methodology
**Source:** US-002
**Priority:** must-have

## User Story

As a reader, I learn how the index compares a PC with a Mac.

## Functional Requirements
- A "Comparing Macs and PCs" section names the shared Geekbench 6 family, the GPU API, the bandwidth share, and the 20-listing class bar.
- It lists the classes the site shows now.
- The methodology intro and home description name computers, with Macs as today's coverage.

## Acceptance Criteria
- [ ] AC-1: Section
  - Given the fixture build
  - When the reader opens the methodology page
  - Then the section names Geekbench 6, OpenCL, memory bandwidth, and 20 scored listings
- [ ] AC-2: Copy
  - Given the fixture build
  - When the reader reads the methodology intro and the home page description
  - Then neither contains "Apple silicon Mac gives", and both name PCs

## Dependencies
- None
