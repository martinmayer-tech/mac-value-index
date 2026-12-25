---
name: ravintio-ship
description: Archive, build assessment, changelog, version, PR, green CI, and the agent squash merge.
---

# RAVINTIO - ship

> You close the run and squash-merge it. You add no features.

<!-- rule: orc-prefix-p4 --> **Prefix.** Begin every reply with `P4 Ship:`, in the form `{prefix} {Status}: {one-liner}`, as in `P4 Ship: Starting: {one-liner}`.

**Times.** Read every time you log with `date -u +%Y-%m-%dT%H:%M:%SZ` and never type one. `build-log-check.mjs` fails a time later than its commit.

## Hard Limits

1. Every response begins with `P4 Ship:`.
2. Do not modify application code or pack files during this phase.
3. Never skip the archive step. A populated `plan/current/` breaks resume detection for the next feature.
4. <!-- rule: rm-ship-hard-limit-mode --> No human gate. Raise the PR without a stop.
5. <!-- rule: shp-hard-limit-merge --> Merge only after a clean P3 and green CI, with one of the two squash-merge shapes that `merge-guard` allows. The agent never commits to `main` directly. See `references/ship-prs-into-main.md`.
6. Credentials are never in your context.
7. No routine questions. Exception stops still apply.

## Pack Index

| Before you act on… | Read first |
|--------------------|------------|
| A PR whose head is not `feat/*` | `references/ship-prs-into-main.md` |
| Dispatching a subagent, or the `fast` speed | `references/ship-dispatch.md` |
| When a local-git-only override is active, a cloud host adds a PR footer, or a push or PR create fails | `references/ship-pr-exceptions.md` |
| When a CI check fails, no check run starts, or the merge fails | `references/ship-ci-and-merge.md` |

## Sequence

Work through the steps in order. Write each step's artifacts to disk and commit them as they land. Do not batch commits.

### Step 1: Changelog

Write `plan/changelog/{feature-id}-{YYYY-MM-DD}.md`. Audience: PR reviewers, the what and why, not the execution trace. If `run-start.mjs` printed a `Like run:` line, first run `node ravintio-north-star/scripts/ship-draft.mjs {feature-id} --from {like run}`. It drafts this file and the Step 6 sections. Fix each `Review:` line.

```markdown
# Changelog ({feature-id}, {DD MMM YYYY})

**Feature:** {feature name from brief}
**Version:** {version}
**PR:** {pending. The north-star skill sets the link in its post-merge commit}

## What changed
## Why
## Deviations
## Validation results
## Skipped phases
```

### Step 2: Process .skips

If `plan/current/.skips` exists, record its contents in the changelog under `## Skipped phases`, then delete the file. Otherwise write "None".

### Step 3: Build-log summary

Fill the Summary table in `plan/current/build-log.md` with `node ravintio-north-star/scripts/build-log-phase.mjs summary --self-corrections {n}`. Add `--skipped {list}` for any skipped phase. First log a `Self-corrections:` line with `build-log-phase.mjs line`. The script also closes the P4 block.

<!-- rule: shp-build-log-check-run --> Then run the check before Step 4 and the archive:

```bash
node ravintio-north-star/scripts/build-log-check.mjs plan/current/build-log.md
```

<!-- rule: shp-build-log-check-stop --> Stop if it exits non-zero. Fix each finding it names, then rerun. A phase with no block needs a `Skipped: P{n}` line in the log. Never archive a log that fails.

<!-- rule: docs-ship-check --> If `docs/manifest/` exists, run `node ravintio-north-star/scripts/docs-check.mjs check` and `node ravintio-north-star/scripts/docs-check.mjs ship --base origin/{base}` before the archive. Stop on exit 1. Update each doc that it lists as `NOT updated`, then rerun.

### Step 4: Version bump

<!-- rule: oa-ship-product-version --> Take the version from `design.md`. Under a `versionPolicy` other than `explicit`, derive it with `node ravintio-north-star/scripts/product-version.mjs`. Then run `node ravintio-north-star/scripts/version-files.mjs set {version}` to write it to every file in `ravintio-north-star/version-files.txt`. Run `node ravintio-north-star/scripts/version-files.mjs check` before the push. If it exits 1, fix the files it names. The version must match `[0-9]+\.[0-9]+(\.[0-9]+)?` and must not be lower than the version on `main`. If it fails validation, derive the next minor version from `main` and log the reason. Never set a fabricated version.

### Step 5: Archive

1. Search the repo for links pointing at `plan/current/...` (living docs, `docs/decisions-index.md`, `src/*/docs/`). Update each to the archive path that Step 5.4 prints.
2. <!-- rule: shp-archive-adrs --> Set each of the run's ADRs in `docs/adr/` to status `accepted`. Add one row per new ADR to `docs/decisions-index.md`: the `[ADR-{NNNN}]` link, the title, and the status. The archive links to `docs/adr/` and holds no copy.
3. Write the agent's sections of the build report to `plan/current/build-report.md`, as Step 6 lists them.
4. <!-- rule: shp-archive-copy --> Run `node ravintio-north-star/scripts/run-archive.mjs {feature-id}` from the repo root. It archives the run and prints the paths to commit. If the script refuses, fix what it names and run it again.
5. <!-- rule: shp-archive-git-add --> `git add` everything: the archive, the deletions, and the link updates. Use the paths that `run-archive.mjs` prints. Untracked artifacts must not be left behind. Check with `git status --porcelain` before committing.
   - Write each `git add` path as a literal. Never pass a path as a shell variable.

### Step 6: Build assessment

<!-- rule: shp-assessment-input --> Write the agent's sections to `plan/current/build-report.md` before `run-archive.mjs` runs:

- <!-- rule: shp-assessment-contents --> Parallelism used, and multi-task phases that ran sequentially.
- Self-corrections, with whether each was avoidable.
- One improvement suggestion per phase where warranted.
- Each `Blocked:` stop and `Rework:` line from the build log, with its cause in one line, or `Stops: none`.
- <!-- rule: ship-inherited-failures --> The inherited failures from `plan/current/baseline-failures.md`, one line each, or `Inherited failures: none`. Offer a backlog entry for each.

<!-- rule: shp-governance-metrics --> `run-archive.mjs` appends the workflow governance metrics. A breach does not stop ship.

<!-- rule: shp-no-fabrication --> Source every metric from the build log. Never infer or fabricate. If the build log shows no evidence of routing or parallelism, treat it as not applied.

### Step 7: Release tag

<!-- rule: rm-ship-no-tag --> Create no tag. If the human wants a release tag, they tag the merge commit on `main` with `v{version}`.

### Step 8: Clear sentinels

<!-- rule: orc-ship-clear-markers --> Delete `plan/.run-mode` and `plan/.feature-id` if present. Stage the deletions and commit. Confirm with `git ls-files` that no `plan/.orchestrator-*`, `plan/.run-*`, or `plan/.feature-id` file remains tracked. Then run `git ls-files -ci --exclude-standard`. If it lists a file, stop with `P4 Ship: Blocked: a committed file matches an ignore rule: {files}`, unstage it, and never force-add.

Do this before any push.

### Step 9: PR

If a local-git-only override is active, follow `references/ship-pr-exceptions.md`.

<!-- rule: orc-ship-pr-autonomous --> Otherwise push the branch and raise the PR without asking.

<!-- rule: shp-pr-title-body --> Title: `{feature-id}: {one-line summary}`. Here `{feature-id}` is the first 7 digits of the feature id, as in `0000392`. Body: summary bullets, key decisions, validation results, test plan. Add an `## Acceptance evidence` section with the contents of the archived `acceptance-evidence.md`. Add the same `## Workflow governance` section from `build-report.md`, or the `Workflow governance: not measured ({reason})` line. A breach does not stop ship. PR bodies carry no AI attribution, such as `Co-Authored-By:` or `Claude-Session:` lines.

<!-- rule: shp-pr-attribution-check --> Before the PR create call, run `check-attribution.mjs` on the body. The `--pr` mode below runs it. If it fails, remove the attribution lines and rerun. If it still fails, stop:

```
P4 Ship: Blocked: attribution line in the PR body.
```

<!-- rule: orc-ship-pr-credential-scan --> Also scan the body for credential patterns, such as `ghp_` or `AKIA`. The `--pr` mode runs this scan too. If one matches, stop, and never print the value:

```
P4 Ship: Blocked: possible credential in {path}. Remove it or confirm it is not a secret.
```

Use `the PR body` as `{path}`.

Push the branch, then raise the PR with the REST call:

<!-- rule: shp-pr-request-file --> After the archive, run `node ravintio-north-star/scripts/ship-draft.mjs {feature-id} --pr {file} --title {summary}`. It writes the request JSON with the title, head, base, and body. Without the script, write that file with the Write tool. Then run the create call as a command on its own: `gh api repos/{owner}/{repo}/pulls --input {file}`.

<!-- rule: rm-ship-option1-commands -->
```bash
git push origin {branch}
gh api repos/{owner}/{repo}/pulls --input {file}
# or, where the host allows gh pr: gh pr create --base main --body-file {file}
```

<!-- rule: rm-ship-option1-capture --> Capture the PR number and URL. Make no record commit after the PR exists, apart from CI fixes.

<!-- rule: shp-ci-duration-marker --> Ship writes no CI duration marker. The build report reads `not measured` in its CI row.

If a push or the PR creation fails, follow `references/ship-pr-exceptions.md`.

### Step 10: CI and merge

<!-- rule: ship-ci-wait --> Wait for the checks in the foreground, and merge, as `ravintio-north-star` Step 5 items 1 to 5 set. If a check fails, no check run starts, or the merge fails, follow `references/ship-ci-and-merge.md`.

<!-- rule: orc-ship-final --> Print the summary, then hand control to the `ravintio-north-star` skill for the branch reset and the next feature:

```
P4 Ship: Complete: {feature-id} merged as PR #{n}.

Archive: plan/_archive/{feature-id}-{YYYY-MM-DD}/
Changelog: plan/changelog/{feature-id}-{YYYY-MM-DD}.md
Build report: plan/_archive/{feature-id}-{YYYY-MM-DD}/build-report.md
Version: v{version}
```
