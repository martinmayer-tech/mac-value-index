---
name: feature-pipeline
description: Run the RAVINTIO pipeline from feature brief to merged PR. The single route for every change.
---

# Feature Pipeline

The single route through RAVINTIO. Every change runs this pipeline.

## Every change is a feature change

There is one route. A small change is a small run: fewer requirements, a
shorter plan, and a quicker pass through the same five gates. It is not a
different route.

## Prerequisites

- A feature brief at `plan/current/feature-brief.md`.
- If you don't have one, use the
  [feature brief template](../templates/feature-brief.template.md).

## Phases

The pipeline has five phases. The orchestrator owns discovery and drives the
run. Each later phase has its own skill, which the orchestrator
invokes in order.

| # | Phase | Owner | Produces |
|---|-------|-------|----------|
| 1 | Discovery | ravintio-orchestrator | `plan/current/discovery.md`, confirmed `plan/current/design.md` |
| 2 | Plan | ravintio-plan | Requirements at `plan/current/requirements/`, ADRs at `plan/current/adr/` |
| 3 | Implement | ravintio-implement | Code, tests, and docs at `src/{component-id}/` |
| 4 | Validate and accept | ravintio-validate-and-accept | Passing CI, security review, verified acceptance criteria |
| 5 | Ship | ravintio-ship | Archive, build assessment, changelog, version, PR, merge |

### Outer loop

The `ravintio-north-star` skill runs the pipeline once per roadmap feature. The human writes `plan/north-star.md`. The agent writes `plan/roadmap.md`, then runs each row through P0 to P4 and merges it. No phase stops for the human.

### P0: Discovery

The orchestrator drafts the brief from the roadmap row and the north star. It answers each gap itself, picks up backlog entries, locks scope, and writes the design.

**End: agent confirmation.** The agent confirms `plan/current/design.md` against the north star. `gate-write` blocks code until the confirmation line exists.

### P1: Plan

`ravintio-plan` produces one artifact set:

- The execution plan.
- Functional requirements.
- Scope.
- A risk register.
- A glossary.
- An ADR for each decision that shapes the design.

Each ADR names the agent as decider.

**End: a clean consistency check.**

### P2: Implement

`ravintio-implement` builds the feature through a TDD loop per requirement.
Code, tests, and docs land together.

**End: a green full suite.** Every requirement has code, tests, and docs,
and the implementation matches the plan.

### P3: Validate and accept

`ravintio-validate-and-accept` runs CI: lint, typecheck, test, and build.
It self-corrects up to 5 times. It then runs the security review and
checks the acceptance criteria by running the software.

**End: agent acceptance.** The agent puts the acceptance evidence in the PR description.

### P4: Ship

`ravintio-ship` archives `plan/current/` to `plan/_archive/{feature-id}/`,
files the build assessment, writes the changelog entry, and sets the version.
It then raises the PR, waits for green CI, and squash-merges it.

**End: the merge.** The north-star skill then resets the branch and picks the next feature.

## Speed

The `speed` field of `plan/north-star.md` sets the run speed, and the orchestrator writes it to `plan/.run-speed`.
At `fast`, each phase dispatches its listed fast batch in one message. At
`standard`, or when the field is missing, each phase applies its own rules.

## Stops

The loop stops only for these exceptions. Each stop prints `{prefix} Blocked:` and names
the decision the human needs to make:

- A check still fails after 5 attempts.
- A destructive schema operation.
- The security review finds an unmitigated critical or high issue.
- A push, PR creation, or merge fails.
- A possible credential appears in a file the run will commit, or in the PR body.
- A north-star conflict.

The agent asks the human one routine question. It asks for the north star when `plan/north-star.md` is missing.
