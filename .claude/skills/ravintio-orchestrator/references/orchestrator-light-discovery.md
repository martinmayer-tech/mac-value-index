---
title: "Orchestrator reference: Light discovery"
summary: "The light P0 track for fixes and small changes."
status: "active"
version: "2.0.0"
---
# Orchestrator reference: Light discovery

> Read this file when the roadmap row describes a fix or a small change. The Pack Index in `SKILL.md` lists the trigger.

### Choose the light track

<!-- rule: light-offer -->
If the row describes a fix or a small change, take the light track. Log the choice and its reason in the build log.

### Light self-check

<!-- rule: light-questions -->
Answer three gaps: the expected behaviour, the acceptance check, and the version bump.

### Skipped items

<!-- rule: light-skips -->
The light track skips the Scope Lock self-check and the full Discovery Gate Checklist. Every other P0 rule still applies.

### Records

<!-- rule: light-records -->
A light run still writes `discovery.md`, `design.md`, and the build log. The design needs the agent confirmation line, as in the full track.

`design.md` holds every heading in `ravintio-north-star/templates/design.template.md`. The `check-design` script and the `gate-write` hook read them:

- `## Feature`
- `## Product Layer`
- `## Architecture Layer`
- `## Engineering Layer`
- `## Component Paths`
- `## Scope`
- `## Assumptions`
- `## Risks`
- `## Dependencies`
- `## Active Skills`
- `## Skill Map`
- `## Repo Instructions`
- `## Confirmation`

Keep each section short. Write "none" when a section has nothing to say.

### Track marker

<!-- rule: light-marker -->
Record `Track: light` or `Track: full` in the Header table of `discovery.md`. A missing marker reads as full.

### Switch to the full track

<!-- rule: light-switch -->
If the change grows, switch to the full track. Growth means a new component, a schema change, or a second feature. Change the marker to `Track: full`, then add this line to the build log: `Track switched: light to full ({reason})`. Run the Scope Lock self-check and the full Discovery Gate Checklist before you confirm the design.

## Light run: P1 to P4

<!-- rule: light-run -->
A light run follows this section from P1 to P4 in place of the four phase skills (ADR-0072). Each phase keeps its prefix from `CLAUDE.md`. Read every time you log with `date -u +%Y-%m-%dT%H:%M:%SZ`, and never type one. Commit each artifact as it lands, and push at each phase end. Open each phase with `node ravintio-north-star/scripts/build-log-phase.mjs next {n} --skills "ravintio-orchestrator (light run)"`, where `{n}` is the phase that ends.

### P1: Plan

1. If `run-start.mjs` printed a `Like run:` line, run its `p0-draft.mjs` command with `--phase 1`. Fix each `Review:` line and each fact that differs from this run.
2. Without a like run, write each artifact from its template in `ravintio-north-star/templates/`:
   - `story-map.md`, `execution-plan.md`, `scope.md`, `risk-register.md`, and `domain-glossary.md`
   - one requirement file per story under `requirements/`, with `Given`, `When`, and `Then` bullets
3. Fill `## Test impact` in the execution plan from a grep of the test folders for each changed file. Write `none found` for no match.
4. Fill `## Branch-point reads` from `git log -1 --format=%h origin/main -- {path}`. Write `new` for a new file.
5. Write an ADR in `docs/adr/` with `**Decided by:** agent` for each choice the run makes. A re-measure makes none.
6. Run `node ravintio-north-star/scripts/consistency-check.mjs` until it prints `clean`.

### P2: Implement

1. For each unit, write the failing test or check and run it. Then run `node ravintio-north-star/scripts/build-log-mark.mjs RED {unit}`.
2. Make the change and run the check again. Then run the script with `GREEN {unit}`, then with `Done {unit} --class content --tier inline --effort none`.
3. Copy each changed pack skill file to its `.claude/` path in the same commit.
4. Run `node ravintio-north-star/scripts/prose-check.mjs check --files {changed docs}` and `node ravintio-north-star/scripts/docs-check.mjs ship --base origin/main`.
5. Run the full suite once in the foreground, with the command that `baseline-command.mjs` prints.
6. Log `Tests run: REQ-{nnn}: {checks}` and `Tests run: full suite: {n} passed, {m} failed` with `build-log-phase.mjs line`. The script adds the time.

### P3: Validate and accept

1. Commit, then run the suite in a clean clone: `node ravintio-north-star/scripts/clean-clone-test.mjs -- {suite command}`. Save the output outside the repo.
2. Run `node ravintio-north-star/scripts/baseline-failures.mjs check {output}` and `node ravintio-north-star/scripts/archetype-gates.mjs`. Stop only on a `new:` suite. Log any `OS gap:` line.
3. If a like run exists, run its `p0-draft.mjs` command with `--phase 3`. Rewrite each outcome from this run:
   - `verification-report.md`: per criterion, the method, the outcome, and a `file:line` cite or a command result
   - `security-report.md`: each finding with its file, severity, and mitigation
   - `acceptance-evidence.md`: checks, security, execution, search, and docs edit pass, with no raw output
4. A criterion that needs the merge reads `not-verifiable` with its reason.
5. For a docs diff under 30 lines, run the docs edit pass inline against `writing-standards.md`. Log its cycles and the final `prose-check.mjs check` exit code.
6. Commit each report on its own.

### P4: Ship

1. If a like run exists, run `node ravintio-north-star/scripts/ship-draft.mjs {feature-id} --from {like run}`. Fix each `Review:` line in the changelog and `build-report.md`. Source each build report fact from the build log.
2. Log `Self-corrections: {n}`. Then run `build-log-phase.mjs summary --self-corrections {n}` and `node ravintio-north-star/scripts/build-log-check.mjs plan/current/build-log.md`.
3. Run `docs-check.mjs check` and `docs-check.mjs ship --base origin/main`.
4. Run `version-files.mjs set {version}` and `version-files.mjs check`, then commit.
5. Set each ADR of the run to `accepted`, and add its row to `docs/decisions-index.md`.
6. Run `node ravintio-north-star/scripts/run-archive.mjs {feature-id}`. Commit the paths it prints, each as a literal.
7. Check that `git ls-files -ci --exclude-standard` prints nothing.
8. Push. Run `ship-draft.mjs {feature-id} --pr {file} --title {summary}`, then `gh api repos/{owner}/{repo}/pulls --input {file}` on its own. Keep the PR number and `head.sha`.
9. Wait and merge as `ravintio-north-star` Step 5 sets. Its `ci-wait.mjs checks` call runs in the foreground.
