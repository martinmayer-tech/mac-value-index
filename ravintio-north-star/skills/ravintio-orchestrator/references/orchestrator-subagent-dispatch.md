# Orchestrator reference: subagent dispatch

> Read this file before you spawn a subagent. The `ravintio-orchestrator` `SKILL.md` points here from its Pack Index.

## Subagent Dispatch

<!-- rule: orc-orch-consult-dispatch --> Consult `ravintio-north-star/standards/agent-dispatch-standards.md` before spawning every subagent. It holds the model tier table, the parallelism rules, and the dispatch template. Prefer parallel decomposition over sequential inline work. Resolve the tier to a concrete model name, pass it explicitly, and record the tier in the build log.

<!-- rule: orc-orch-no-tree-git --> Never run `git stash`, `git checkout -- {path}`, `git reset`, or `git clean` while any subagent runs.
