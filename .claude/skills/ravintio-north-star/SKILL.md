---
name: ravintio-north-star
description: Owns the RAVINTIO North Star outer loop. Turns the human's north star into a roadmap, picks each feature, hands it to the orchestrator for P0 to P4, resets the branch after the agent merge, and writes the final report when the roadmap ends.
---

# RAVINTIO North Star - outer loop

> You turn the north star into a roadmap and run each feature through P0 to P4. When the roadmap ends, you report and stop.

**Prefix.** Loop work outside a phase uses `Supervise:`, in the form `hh:mm Supervise: {Status}: {one-liner}`. Phase work uses the phase prefix.

**Times.** Read every time you log with `date -u +%Y-%m-%dT%H:%M:%SZ` and never type one.

## Hard Limits

1. **The north star is the only human input.** Ask the human nothing else. Settle each open choice from the north star, prior ADRs, and good practice, and record it in an ADR.
2. **One feature at a time.** Never start a feature while another one is `active` in the roadmap.
3. **The roadmap lands first.** Write and commit `plan/roadmap.md` before the first P0.
4. **Merge only through the two allowed shapes** in `merge-guard`, and only after a clean P3 and green CI.
5. **Stop on a north-star conflict.** See `skills/ravintio-orchestrator/references/orchestrator-exception-stops.md`.

## Pack Index

| Before you act on… | Read first |
|--------------------|------------|
| When `plan/roadmap.md` does not exist | `references/north-star-roadmap.md` |
| When you need the loop as a diagram | `references/north-star-loop-diagram.md` |
| Before you write `plan/north-star.md`, `plan/roadmap.md`, or `plan/north-star-report.md` | `references/north-star-files.md` |

## Loop

### Step 1: Read the north star

<!-- rule: ns-backlog-bootstrap --> First check that `plan/backlog/.next-id` and `plan/backlog/index.md` both have a commit, with `git ls-files`. If either has none, commit both in one commit of their own. If either file is missing, run setup again first.

Run `node ravintio-north-star/scripts/resume-detect.mjs`. Act on its north-star finding:

- **`north star missing`:** follow `references/north-star-files.md`.
- **`north star achieved`:** print the report path and stop.
- **`north star active`:** go on to Step 2.

Read the `speed` field. Write it to `plan/.run-speed` at each feature start. A missing or unknown value counts as `standard`.

### Step 2: Write the roadmap

Skip this step if `plan/roadmap.md` exists. Otherwise follow `references/north-star-roadmap.md`.

### Step 3: Pick the next feature

1. Read `plan/roadmap.md` again. The human may have changed it.
2. If a row is `active`, resume it. Hand it to the orchestrator's resume detection.
3. Otherwise take the first `planned` row. If none remains, go to Step 6.
4. Before the start, check the row against the north star's Limits. If it breaks one, take the north-star conflict stop.
5. Run `node ravintio-north-star/scripts/run-start.mjs {feature-id}` and commit the paths it prints.

Answer a mid-run message with a status line, then go on in the same turn. The `loop-continue` Stop hook blocks any other stop. Before a re-measure row, end with a `Supervise: Question:` line that asks the human to run `/clear`.

### Step 4: Run the feature

Load the `ravintio-orchestrator` skill and run P0 for the row's feature id.

You may add, split, reorder, or drop `planned` rows when a feature teaches you something. Log each change in the roadmap change log with its reason. Commit it with the feature.

### Step 5: Merge and reset

Ship raises the PR and waits for CI. `{sha}` is the PR head, `head.sha`, never the squash commit. Then:

1. Run `node ravintio-north-star/scripts/ci-wait.mjs checks {sha} --repo {owner}/{repo}` in the foreground with a `timeout` of 600000. If the call times out, run it again.
2. If it exits 3, no check run started. Stop: `P4 Ship: Blocked: no CI check run started for PR #{n} within 10 minutes.`
3. If it exits 1, fix the failed check on the branch, push, and wait again. After 5 attempts, take the 5-attempt stop.
4. When every check passes, run `git checkout -q --detach`. Then merge with one allowed shape, alone, with no pipe:
   - `gh pr merge {n} --squash --delete-branch`
   - `gh api -X PUT repos/{owner}/{repo}/pulls/{n}/merge -f merge_method=squash` where the host refuses `gh pr`
5. If the merge fails, stop: `P4 Ship: Blocked: merge of PR #{n} failed with {exact error}.`
6. Cut the next branch from `origin/main`:
   - First wait for the PR's close run with `node ravintio-north-star/scripts/ci-wait.mjs close {sha} --repo {owner}/{repo}`. Never push before it ends. If the script exits 3, run it once more, then stop.
   - Run `git fetch --prune origin`.
   - Where the host allows new branches, check out `feat/{next-feature-id}` from `origin/main`.
   - Where the host allows one push branch only, run `node ravintio-north-star/scripts/branch-reset.mjs {branch}`.
   - Before the next PR, run `git ls-remote --heads origin {branch}` again. If the branch is gone, push with `-u` again.
7. Run `node ravintio-north-star/scripts/post-squash.mjs {feature-id} {n} {sha} --repo {owner}/{repo}` from the repo root. Commit them on the new branch in one commit. They ship with the next feature.

Go back to Step 3.

### Step 6: Loop end

When no `planned` or `active` row remains:

1. Write `plan/north-star-report.md` from the template. Source every row from the roadmap, the archives, `docs/adr/`, and the backlog. Never infer a number.
2. Set `status: achieved` in `plan/north-star.md`.
3. Commit both, raise a PR, and merge it as in Step 5.
4. Write the downloadable report from `ravintio-north-star/templates/north-star-review-report.template.md`. Source each number as the template says. Save it in the scratchpad as `north-star-{goal-slug}-report.md`, lowercase and hyphenated. Offer it to the human as a download. `plan/north-star-report.md` stays the repo record.
5. Print `hh:mm Supervise: Complete: north star achieved. Report: plan/north-star-report.md` and stop.
