---
title: "Main ruleset"
summary: "The GitHub ruleset on main: squash merges only, and a required squash-before-main check."
status: "active"
version: "0.1.0"
---
# Main ruleset

The `main` branch accepts only the squash merge method. Each feature lands on `main` as one commit.

## Ruleset

Create a GitHub ruleset that targets `main`. In its pull request rule, set the allowed merge methods to **Squash** only.

| Branch | Allowed merge methods |
|--------|-----------------------|
| `main` | squash |

## Branches that may target main

Only `feat/*`, `claude/*`, `ccr-*`, `chore/*`, and `hotfix/*` branches may target `main`. The CI job `squash-before-main` fails a PR from any other branch. It also fails a `chore/*` or `hotfix/*` PR with more than one commit. A `feat/*`, `claude/*`, or `ccr-*` PR may hold many commits, because the squash merge folds them into one. The agent squash-merges its own PR after a clean P3 and green CI. `merge-guard` blocks every other merge.

The human also sets `squash-before-main` and `pack-tests` as required status checks on `main`. An optional check only advises. The `pack-tests` job runs the pack suite on every open or updated PR.

## Who applies it

The human applies the ruleset in the repository settings under **Rules**. The agent never changes repository settings.
