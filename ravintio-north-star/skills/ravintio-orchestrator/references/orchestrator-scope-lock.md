---
title: "Orchestrator reference: Scope lock self-check"
summary: "The Scope Lock self-check that runs before the agent confirms the design."
status: "active"
version: "2.0.0"
---
# Orchestrator reference: Scope lock self-check

> Read this file before you act on the topic. The Pack Index in `SKILL.md` lists the trigger.

### Scope Lock self-check

Run this after the P0 self-check and before you confirm the design. It is mandatory.

Read `plan/current/feature-brief.md`. If `## Scenario Paths` holds the four paths, use them. Otherwise derive them from the user stories and acceptance criteria. The four paths:

1. <!-- rule: orc-scope-lock-paths --> **Happy path:** the end-to-end flow when everything works. First action, and what success looks like.
2. **First-run path:** the very first use, before any prior data or state exists.
3. **Error path:** the most likely failure mode and what should happen.
4. **Cross-session continuity:** what state is at risk if something interrupts the session, and how you recover it.

<!-- rule: orc-scope-lock-draft --> **Draft inline.** Draft all four answers yourself, in this context. Do not dispatch a subagent. Frame each from usage, describe the outcome and not the implementation, and write "not applicable" only where true.

<!-- rule: orc-scope-lock-confirm --> **Check each answer against the north star.** An answer that breaks a north-star limit is a north-star conflict. Never confirm it. Take the stop in `orchestrator-exception-stops.md`.

<!-- rule: orc-scope-lock-record --> **Record each answer.** Append to the build log under the P0 block:

```
Scope Lock ({path type}): {one-sentence summary} [source: agent]
```

Defer an item only with its dependency: `Scope Lock, deferred: {description} (blocked until {dependency})`. When all four are in the log, append "Scope Lock complete. All four scenario paths captured."
