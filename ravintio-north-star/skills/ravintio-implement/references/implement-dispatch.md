# Implement reference: Parallel dispatch

> Read this file before you dispatch a subagent, or when `plan/.run-speed` holds `fast`. The text moved verbatim from `SKILL.md` (ADR-0038).

## Parallel dispatch

Independent requirements MUST be dispatched in parallel per `ravintio-north-star/standards/agent-dispatch-standards.md`. Before writing any code:

1. List all requirements for the phase.
2. <!-- rule: piv-implement-parallel-batches --> Take the batches from the `## Concurrency plan` in `plan/current/execution-plan.md`. Do not map dependencies afresh.
3. Dispatch each batch in a single parallel message, in batch order. Record a departure from the batches in the build log with its reason.
4. Record the batch count in the build log. If nothing can be parallelised, state the dependency reason there.

Per-component docs for independent components also parallelise. The registry and dependency graph wait until all component docs exist. If a dispatched subagent finds an out-of-scope bug or gap, it files a `plan/backlog/` entry directly per the dispatch standards.

### Fast batch

When `plan/.run-speed` holds `fast`, dispatch these batches in order, each in one message. Within a batch, every unit writes its own files.

1. <!-- rule: piv-implement-fast-track --> One TDD track per leaf requirement whose files no other track writes. Each track runs test-writer, implementer, refactor, and the improvement loop in sequence.
2. One TDD track per dependent requirement, after its dependencies finish.
3. One unit per independent living doc and per-component doc set, before the full test suite starts.
4. Inline: the registry and dependency graph, then the component manifest close-out.

At `standard`, the steps above apply. The five-attempt escalation stays the same.

### Shared tree

Dispatched units share one working tree.

- <!-- rule: orc-impl-no-tree-git --> Never run `git stash`, `git checkout -- {path}`, `git reset`, or `git clean` while any subagent runs. Each one removes the uncommitted work of the running units.
- To test a clean tree mid-phase, use a scratch clone in a scratch folder.
- If a tree-wide git operation cannot wait, wait for the subagents first. Record in the build log that the step waits for its subagents before the operation.
