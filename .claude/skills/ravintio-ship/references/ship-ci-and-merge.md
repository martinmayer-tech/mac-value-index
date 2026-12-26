# Ship reference: CI and merge

> Read this file when a CI check fails, no check run starts, or the merge fails. The `ravintio-ship` `SKILL.md` points here from its Pack Index.

Wait for the PR's checks. Read them with `gh api repos/{owner}/{repo}/commits/{sha}/check-runs`. Wait in the foreground and rerun on the time limit.

- If no check run starts within 10 minutes, stop: `P4 Ship: Blocked: no CI check run started for PR #{n} within 10 minutes.`
- A failed check counts as a failing check. Fix it on the branch, push, and wait again. Log each attempt as a `Rework:` line. After 5 attempts, take the 5-attempt stop.

<!-- rule: ship-agent-merge --> When every check passes, merge with one allowed shape, as a command on its own:

```bash
gh pr merge {n} --squash --delete-branch
# or, where the host refuses gh pr:
gh api -X PUT repos/{owner}/{repo}/pulls/{n}/merge -f merge_method=squash
```

If the merge fails, stop: `P4 Ship: Blocked: merge of PR #{n} failed with {exact error}.`
