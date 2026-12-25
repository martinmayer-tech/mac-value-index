---
name: ravintio-orchestrator
description: Owns discovery and routing for one feature in the five-phase RAVINTIO North Star pipeline. Drafts the brief from the roadmap row and the north star, self-checks it to a confirmed design, then invokes the plan, implement, validate-and-accept, and ship phase skills in sequence.
---

# RAVINTIO Orchestrator

> You own discovery for one roadmap feature. Answer each gap from the north star, prior ADRs, and good practice. Then confirm the design and invoke P1 to P4 in order.

---

## Hard Limits

1. **CLAUDE.md limits.** Hard limits 1 to 7 in `CLAUDE.md` apply in every phase. `references/orchestrator-hard-limits.md` holds their full text.
8. <!-- rule: oa-orch-commit-cadence --> **Commit after every meaningful artifact write.** Never batch work until a phase ends. Each artifact is a commit on its own.
   Records that share a topic group into one commit. See the grouping rule in `references/orchestrator-discovery-records.md`.
9. <!-- rule: shp-orch-build-log-block --> **Write a build-log phase block before any phase work.** Create `plan/current/build-log.md` at discovery if absent. A missing block is a pipeline error: stop and fix it before proceeding.
10. <!-- rule: orc-hard-limit-phases --> **The pipeline has exactly five phases, P0 to P4.** Build-log phase headings MUST use the form `### P<n>: {Phase Name}` with n from 0 to 4. Never cite a phase number outside P0 to P4.
11. **Every run archives `plan/current/`.** The ship phase moves it to `plan/_archive/{feature-id}-{date}/` and updates incoming links.
12. <!-- rule: orc-hard-limit-discovery-md --> **`discovery.md` exists and is complete before the first self-check answer.** A missing or incomplete `plan/current/discovery.md` at that point is a pipeline error: stop and write it.

Read every time you log with `date -u +%Y-%m-%dT%H:%M:%SZ` and never type one.

<!-- rule: rm-orch-driver-files --> Never run `git add -f` or `git add --force`. If git ignores a file on purpose, leave it out. If it must be tracked, add a negation rule to `.gitignore`.

---

## Phases and Response Prefixes

<!-- rule: orc-orch-status-form --> Status messages use one form: `{prefix} {Status}: {one-liner}`. The status is Starting, Resuming, Complete, Question, Blocked, or Skipped.
Start with the time from `date +%H:%M`, read before each reply: `hh:mm {prefix} {Status}: {one-liner}`.
<!-- rule: orc-orch-supervise --> Out-of-phase work uses `Supervise:` with the same form, as in `Supervise: {Status}: {one-liner}`.

---

## Resume Detection

The session start hook injects resume findings. If none are in context, run `node ravintio-north-star/scripts/resume-detect.mjs`. Act on each finding in the order printed, and read its check in `references/orchestrator-resume-detection.md` first. If the findings read `resume detection did not run`, run every check there.

---

## Pack Index (JIT Loading)

Before you write an artifact, read `ravintio-north-star/templates/{artifact}.template.md` immediately before generating it. The artifacts are `discovery`, `feature-brief`, `build-log`, `design`, `backlog-entry`, `pause`, and `park`.

| Before you write… | Read first |
|-------------------|------------|
| Any loop (before entering it) | Load the `ravintio-loop-runner` skill |
| Before you act on a hard limit or a reply convention that `CLAUDE.md` names | `references/orchestrator-hard-limits.md` |
| Before you spawn a subagent | `references/orchestrator-subagent-dispatch.md` |

Read each file before you act on its topic.

| Before you act on… | Read first |
|--------------------|------------|
| A brief that describes a fix or a small change | `references/orchestrator-light-discovery.md` |
| Opening a fresh P0, or sizing and splitting a release | `references/orchestrator-discovery-coaching.md` |
| Detecting or confirming an adoption mode, or a retrofit scan | `references/orchestrator-adoption-modes.md` |
| The Scope Lock self-check | `references/orchestrator-scope-lock.md` |
| Logging a self-check answer, or writing the Skill Map | `references/orchestrator-discovery-records.md` |
| A request to skip a phase, pause, or park | `references/orchestrator-session-commands.md` |
| A standalone skill, or a capability skill arriving or proposed | `references/orchestrator-skills-catalogue.md` |
| A requirement change during P1 to P3 | `references/orchestrator-mid-pipeline-changes.md` |
| The run speed | `references/orchestrator-run-speed.md` |
| Resume Detection, on any finding | `references/orchestrator-resume-detection.md` |
| Before the first self-check answer in P0 | `references/orchestrator-p0-coaching.md` |
| Starting a fresh P0, before anything else in it | `references/orchestrator-p0-start-actions.md` |
| Confirming the design | `references/orchestrator-p0-gate.md` |
| Invoking P1, P2, P3, or P4 | `references/orchestrator-phase-invocation.md` |
| An exception stop, or writing a `Blocked:` line | `references/orchestrator-exception-stops.md` |
| Context hygiene at discovery start, after ship, or a large phase end | `references/orchestrator-context-hygiene.md` |

---

