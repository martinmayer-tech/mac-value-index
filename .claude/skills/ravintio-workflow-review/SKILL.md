---
name: ravintio-workflow-review
description: Reviews one or more archived runs against the pack rules, files one backlog entry per gap, and writes a downloadable review report. Invoked when the human asks for a workflow review outside a feature run.
---

# RAVINTIO - workflow review

Run this skill when the human asks for a review of the workflow against one or more runs. It writes no `plan/current/` artifact and needs no design.

<!-- rule: wr-prefix --> **Prefix.** Begin every reply with `Supervise:`, in the form `hh:mm Supervise: {Status}: {one-liner}`.

## Inputs

- The runs to review. With no runs named, review the runs of the current north star, from `plan/roadmap.md`.
- The pack rules: the phase skills under `ravintio-north-star/skills/`, `ravintio-north-star/standards/`, and the hooks under `ravintio-north-star/hooks/enforcement/`.

## Sources

<!-- rule: wr-sources --> Read each source for each run. If a source is missing, list it under `## Gaps in the record` and go on.

| Source | Path | What to take |
|--------|------|--------------|
| Build log | `plan/_archive/{run}/build-log.md` | Phase times, markers, `Blocked:`, `Rework:`, self-corrections, `CI duration`, `Merged` |
| Build report | `plan/_archive/{run}/build-report.md` | Self-corrections, suggestions, workflow governance, dispatch table |
| Verification and evidence | `plan/_archive/{run}/verification-report.md`, `acceptance-evidence.md` | Criteria that did not run live, and why |
| Changelog | `plan/changelog/{run}-{date}.md` | Deviations |
| ADRs | `docs/adr/` | Choices the agent made, and their revisions |
| Hook blocks | The session transcript, when the review runs in the same session | Each hook that blocked a call, and the command shape |
| CI markers | The `CI duration` lines and the PR check runs | Failed or slow checks |
| Backlog | `plan/backlog/` | Open entries, so no gap is filed twice |

## Checks

<!-- rule: wr-checks --> Run each check against each run. Each failed check is one finding.

1. **Phase order.** Each phase block opens after the last one closes, and P0 to P4 each have a block or a `Skipped:` line.
2. **Markers.** Each unit has `RED`, `GREEN`, and `Done` lines in that order, with no batch of three at one time.
3. **Times.** Run `node ravintio-north-star/scripts/build-log-check.mjs` on each archived log, and count each finding. On a merged log it skips checks 10 and 13. Each `Wall clock` and `Wall clock (s)` matches its `Start` and `End`. A 0-second phase that did real work is a finding. An older log with minutes only reads 0 for a short phase, so check its `Start` and `End`.
4. **Hook blocks.** Each block names a rule. A block that a pack rule told the agent to cause is a pack gap, not an agent slip.
5. **Manual steps.** A step the agent did by hand, where a pack script or rule should do it, is a finding.
6. **Departures.** Each deviation in the changelog and each skipped rule is a finding, with its cause.
7. **Unverified criteria.** Each criterion that did not run live is a finding, with the reason.
8. **Docs match reality.** Each skill or doc that names a missing path or a command the host refuses is a finding.

## File the backlog

<!-- rule: wr-file-backlog --> For each finding that the open backlog does not cover:

1. Reserve an id with `node ravintio-north-star/scripts/reserve-id.mjs`.
2. Write `plan/backlog/{id}-{slug}/entry.md` with the front matter and sections of the existing entries: Problem, Suggested Action, and Why Deferred.
3. Run `node ravintio-north-star/scripts/backlog-index.mjs`, then `node ravintio-north-star/scripts/prose-check.mjs check --files {entry}`.
4. Commit the entries and the index together.

Group findings that one change fixes into one entry. Never file an entry for a finding that an open entry covers. Add a line to that entry instead.

## Write the report

<!-- rule: wr-report --> Write the report from `ravintio-north-star/templates/workflow-review.template.md`. Fill each section:

- `## Scope`: the runs, the north star, and the sources read.
- `## Summary`: two or three sentences on what worked and what did not.
- `## Findings`: one row per finding, with the check, the evidence, and the backlog id.
- `## What worked`: rules that ran as written and caught a real problem.
- `## Gaps in the record`: sources that were missing.
- `## Backlog filed`: the new entry ids and titles.

<!-- rule: wr-sourcing --> Take every number from a source. If no source holds it, write `not recorded`. Name actors by role, such as "the human" or "the agent". Name no colleague. If a credential appears in any source, flag it and leave it out.

<!-- rule: wr-offer --> Save the report in the scratchpad as `workflow-review-{last run id}.md`, lowercase and hyphenated. Offer it to the human as a download. The backlog entries in git are the record. The report is a copy for the human.

## Stops

None beyond the standing exception stops. The review changes no pack file. A fix goes through the backlog and a later north star.
