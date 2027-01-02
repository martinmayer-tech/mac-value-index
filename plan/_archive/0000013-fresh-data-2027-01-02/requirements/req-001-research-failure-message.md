---
title: "Requirement: REQ-001 - research-failure-message"
summary: "A weekly run that cannot open its pull request names the blocking setting and links the ready branch."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - research-failure-message

**Feature:** 0000013-fresh-data
**Source:** US-001
**Priority:** must-have

## User Story

As the maintainer, I see which setting blocks the weekly pull request, so that I fix it in one step.

## Functional Requirements
- If `gh pr create` fails, the step writes a workflow error that names **Allow GitHub Actions to create and approve pull requests**.
- The job summary links `compare/main...research/{date}` so a person can open the pull request.
- The step still exits 1, so the tracking issue updates. The issue note says to read the job summary.

## Acceptance Criteria
- [ ] AC-1: Named setting
  - Given `gh pr create` fails
  - When the step ends
  - Then the log holds an `::error::` line naming the setting, and the summary holds the compare link
- [ ] AC-2: Success path unchanged
  - Given `gh pr create` succeeds
  - When the step ends
  - Then it exits 0 and writes no error

## Dependencies
- None
