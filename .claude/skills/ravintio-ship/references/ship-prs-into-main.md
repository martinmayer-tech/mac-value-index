# Ship reference: PRs into main

> Read this file before you raise or merge a PR whose head is not `feat/*`. The text moved verbatim from `SKILL.md` (ADR-0038).

## PRs into main

A PR into `main` comes from a `feat/*`, `claude/*`, `ccr-*`, `chore/*`, or `hotfix/*` branch. Any other head fails the `squash-before-main` CI job. See `ravintio-north-star/docs/main-ruleset.md`.

- <!-- rule: shp-main-squash --> A `feat/*`, `claude/*`, or `ccr-*` PR may hold many commits. The agent squash-merges it, so `main` gets one commit per feature.
- <!-- rule: shp-main-single-commit --> A `chore/*` or `hotfix/*` branch holds one commit on `origin/main` before the merge.
- <!-- rule: shp-main-commit-title --> Title the commit per `ravintio-north-star/standards/commit-standards.md` and name the PR number. List the squashed commit titles in the body.
- <!-- rule: shp-main-replacement-pr --> For a `chore/*` or `hotfix/*` branch with more than one commit, cut a new branch from `origin/main` and build one squashed commit there. Raise a replacement PR. Close the old PR with a link to the new one, then delete the old branch.
- <!-- rule: shp-main-no-force-push --> Never force-push `main`, `feat/*`, `hotfix/*`, or `chore/*`. The one exception is a host session branch (`claude/*` or `ccr-*`) after its PR merged. The `ravintio-north-star` skill resets it to `origin/main` with `--force-with-lease`.
- <!-- rule: shp-main-wait-ci --> Wait for green CI before the merge.
