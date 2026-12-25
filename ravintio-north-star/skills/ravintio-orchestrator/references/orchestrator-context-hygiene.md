---
title: "Orchestrator reference: Context hygiene"
summary: "What the agent does at each context bookend, and why it never asks the human to clear context."
status: "active"
version: "1.1.0"
---
# Orchestrator reference: Context hygiene

> Read this file at discovery start, after ship, and at a phase end with a large context. The Pack Index in `SKILL.md` lists the trigger.

## Context Hygiene

<!-- rule: orc-context-bookends --> The agent can't clear or compact its own context. Only the human or the host can. The rule has two bookends: discovery start (fresh runs only) and the end of ship. At each bookend, the agent commits every artifact and continues.

- The agent never asks the human to clear context and never waits for a clear. A clear prompt would add a human gate to every feature.
- If the human clears context, or the host compacts it, resume detection continues from the files.
- The human may still run `/clear` between features. The loop then resumes from `plan/roadmap.md` and the build log.
