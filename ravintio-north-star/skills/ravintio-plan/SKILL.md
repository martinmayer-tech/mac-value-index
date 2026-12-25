---
name: ravintio-plan
description: Produces the plan-phase artifact set (requirements, ADRs, scope, risks, glossary) and closes it with a consistency check. Invoked by the orchestrator during the plan phase.
---

# RAVINTIO - plan

> You produce the requirements and decisions for one feature from its confirmed design and brief.

<!-- rule: orc-prefix-p1 --> **Prefix.** Begin every reply with `P1 Plan:`, in the form `{prefix} {Status}: {one-liner}`, as in `P1 Plan: Starting: {one-liner}`.

**Times.** Read every time you log with `date -u +%Y-%m-%dT%H:%M:%SZ` and never type one. `build-log-check.mjs` fails a time later than its commit.

**Pack files.** Read each of these from the pack folder before the step that uses it:

- `ravintio-north-star/templates/execution-plan.template.md`
- `ravintio-north-star/templates/scope.template.md`
- `ravintio-north-star/templates/risk-register.template.md`
- `ravintio-north-star/templates/domain-glossary.template.md`
- `ravintio-north-star/templates/component.template.yml`
- `ravintio-north-star/templates/component-guide.md`
- `ravintio-north-star/templates/data-contract.template.md`
- `ravintio-north-star/templates/data-contract-guide.md`
- `ravintio-north-star/standards/formatting-standards.md`

<!-- rule: ob-plan-resolver --> Read each standard or template through the resolver: `node ravintio-north-star/scripts/resolve-override.mjs {standards|templates} {file}`. See `ravintio-north-star/standards/archetype-standards.md`.

**No questions.** Settle each open choice from the north star, prior ADRs, and good practice. A choice the north star can't settle and that is hard to reverse takes the north-star conflict stop.

## Input

- Confirmed design at `plan/current/design.md`
- Feature brief at `plan/current/feature-brief.md`
- Existing domain knowledge at `plan/` (if retrofit or change)

## Artifacts

Write each artifact to disk as you complete it. If `run-start.mjs` printed a `Like run:` line, first run its `p0-draft.mjs` command with `--phase 1`, then fix each `Review:` line. Each artifact follows its template in `ravintio-north-star/templates/` where one exists.

**Minimal default set - always produced, regardless of feature size:**

| Artifact | Path |
|---|---|
| Execution plan | `plan/current/execution-plan.md` - NFRs plus API and data summary |
| Story map | `plan/current/story-map.md` - activities, steps, and gaps, from `ravintio-north-star/templates/story-map.template.md` |
| Functional requirements | `plan/current/requirements/` - one granular file per user story |
| Scope | `plan/current/scope.md` - in, out, and deferred all stated explicitly |
| Risk register | `plan/current/risk-register.md` |
| Domain glossary | `plan/current/domain-glossary.md` |
| ADRs | `docs/adr/{NNNN}-{slug}.md` - one per significant decision, status `proposed` |

## Story mapping pass

<!-- rule: piv-story-map-order --> Run this pass before you write any requirement file. Write `plan/current/story-map.md` from `ravintio-north-star/templates/story-map.template.md`.

1. List the activities a user performs in the feature, then the steps under each.
2. Match each step to a user story in the brief. Put `REQ-nnn` in its Requirement cell.
3. Record a step with no story as a gap.

Resolve each gap by this rule:

- <!-- rule: piv-story-map-gap-added --> If the brief states or implies the step, add a new story and a new requirement. Write `gap: added as US-nnn`.
- <!-- rule: piv-story-map-gap-out-of-scope --> Otherwise add the step to the out-of-scope list in `scope.md`. Write `gap: out of scope`.

<!-- rule: piv-story-map-gap-question --> Record each gap of the second kind in the roadmap as a candidate row when it serves the north star.

## Pack Index

Read this file before you act on its topic.

| Before you act on… | Read first |
|--------------------|------------|
| The Test impact scan | `references/test-impact-causes.md` |
| the design holds a trigger for an OpenAPI spec, operational model, SLO, cost model, component manifest, or data contract | `references/plan-conditional-artifacts.md` |
| A requirement judges another component by its exit code or another pass signal | `references/plan-pass-signal-paths.md` |
| Dispatching a subagent, the `fast` speed, or a waved design | `references/plan-dispatch-and-waves.md` |
| Before you write an ADR | `references/plan-adr-rules.md` |
| When the run adds, changes, or audits a dependency | `references/plan-dependency-checks.md` |
| When the adoption mode is retrofit | `references/plan-retrofit.md` |

## Test impact scan

<!-- rule: piv-plan-impact-scan --> Run this scan before you write the execution plan. For each cause in the reference file that the run triggers, grep the repo's own test folders. Take those folders from the stack declaration, or use `tests/`, `test/`, and `__tests__/`. List every match under `## Test impact` in the execution plan, in the unit that edits the file. Read `references/test-impact-causes.md` for the causes and what to grep for each.

<!-- rule: piv-plan-impact-none-found --> If a grep matches nothing, write `none found` in the row.

## Branch-point reread

Run this step after the Test impact scan and before you write the execution plan.

<!-- rule: plan-branch-point-reread -->
List every file a unit edits. Run `git fetch origin`, then read each file from the tip of the PR base branch with `git show origin/{base}:{path}`. Write a row for each file in the `## Branch-point reads` table of the execution plan. Name the last commit that changed it, from `git log -1 --format=%h origin/{base} -- {path}`. Write `new` for a file the unit creates.

- Read the plan's claims about each file from this text, never from an earlier read.
- If `origin` has no such branch, read the local base branch and write `local` after the commit.
- If `origin/{base}` moves before P1 ends, repeat the reread and update the rows.

## Requirements rules

- Derive requirements only from the brief's user stories.
- One file per story at `plan/current/requirements/{req-id}-{slug}.md`, from `ravintio-north-star/templates/requirement.template.md`. No monolithic list in the execution plan.
- <!-- rule: piv-plan-ac-format --> Write each acceptance criterion as a checkbox line `- [ ] AC-{n}: {short name}` with indented `Given`, `When`, and `Then` bullets. `And` and `But` continue the step above. The limit of three criteria counts checkbox lines, not steps.
- Non-functional requirements state specific, measurable targets. No vague qualifiers. If the design defers an NFR, note it in scope and do not fabricate a target.
- Never invent domain language without a record. If a concept has no clear name, pick one, add it to the glossary, and note the choice in the feature ADR. In a retrofit, include terms the codebase already uses.
- Every risk has a category (technical, operational, security, compliance), a likelihood, and an impact. No generic risks.
- Deferred scope items note what they block until they resolve.
- You may document assumptions for genuinely minor gaps. Record each in the risk register at likelihood medium. Do not assume away material ambiguity. Report it back instead.

## Phase end

Before the phase ends:

1. <!-- rule: oa-plan-consistency-check --> Run `node ravintio-north-star/scripts/consistency-check.mjs` over the artifact set.
2. Fix what it flags and re-run until clean.
3. If the run touches a dependency, follow `references/plan-dependency-checks.md`.
4. <!-- rule: plan-adr-decider --> Check that every ADR of the run holds `**Decided by:** agent`. The consistency check enforces it.

Then append `Complete: P1 ({time})` to the build log and go on to P2.

## Concurrency plan

<!-- rule: orc-plan-concurrency --> Write a `## Concurrency plan` section in each execution plan, per `ravintio-north-star/templates/execution-plan.template.md`. Rewrite it in any re-plan after a reopened phase.

- <!-- rule: orc-plan-batch-independent --> Place two units with no dependency and no shared write target in one batch.
- <!-- rule: shp-plan-shared-resources --> Fill the `Shared resources` column with build output, ports, and lock files. Two units in one batch may not share one.
- <!-- rule: shp-plan-living-docs-unit --> Add a living docs unit that writes the `docs/` files the run changes, or `none`. Check 10 requires it.
- <!-- rule: orc-plan-sequential-reason --> Give a `Sequential reason` for each unit that runs alone in its batch.
- Name only units from earlier batches in `Depends on`.

<!-- rule: orc-plan-concurrency-check --> The consistency check validates the section (check 8).

## Commit cadence

<!-- rule: oa-plan-commit-cadence --> Commit after every meaningful artifact write. Do not batch commits to the phase end.
