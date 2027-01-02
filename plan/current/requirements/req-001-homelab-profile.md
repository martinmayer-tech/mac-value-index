---
title: "Requirement: REQ-001 - homelab-profile"
summary: "A homelab profile validates, scores the latest snapshot, and leaves the other profiles unchanged."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - homelab-profile

**Feature:** 0000008-profiles-and-methodology
**Source:** US-001
**Priority:** must-have

## User Story

As a homelab buyer, I rank listings for an always-on container and VM host.

## Functional Requirements
- `profiles/homelab.yaml` weights multi-core first, then memory headroom, then usable storage.
- It reserves 8 GB of RAM and 100 GB of SSD for the host, with floors of 16 GB and 256 GB.
- The latest results carry its ranking. The other 3 profile results stay byte-identical.

## Acceptance Criteria
- [ ] AC-1: Profile
  - Given the repository profiles
  - When the backend reads them
  - Then homelab validates, is not the default, and weights multi-core above memory above storage
- [ ] AC-2: Results
  - Given the committed 2027-01-02 results
  - When the test reads them
  - Then they hold 4 profiles, and the homelab ranking lists every listing that meets its floors

## Dependencies
- None
