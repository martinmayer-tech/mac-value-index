# Ship reference: PR exceptions

> Read this file when a local-git-only override is active, a cloud host adds a PR footer, or a push or PR create fails. The `ravintio-ship` `SKILL.md` points here from its Pack Index.

<!-- rule: shp-pr-local-git-only --> If a local-git-only override is active in `ravintio-overrides/instructions/`, output the description block and take the north-star conflict stop. The loop can't merge without a remote.

<!-- rule: shp-pr-host-footer --> A cloud host appends a footer to the PR body after the create call. CI allows that exact footer on a `claude/` or `ccr-` head (ADR-0011). Don't try to remove it.

If a push or the PR creation fails, stop. Report the exact error and do not retry with force:

```
P4 Ship: Blocked: {command} failed with {exact error}. Fix the remote or the credentials, then tell the agent to retry.
```
