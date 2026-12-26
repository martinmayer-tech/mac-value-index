# Plan reference: Dispatch, fast batch, and waves

> Read this file before you dispatch a subagent, when `plan/.run-speed` holds `fast`, or when the design groups features into waves. The text moved verbatim from `SKILL.md` (ADR-0038).

## Parallelism

Dispatch subagents per `ravintio-north-star/standards/agent-dispatch-standards.md`.

| MUST parallelise | Cannot parallelise |
|---|---|
| Requirement files for independent stories | Requirements that reference each other |
| Scope, risk register, and domain glossary | Execution plan summary before requirements are drafted |
| ADRs for independent decisions | An ADR that builds on another ADR's decision |
| Component manifest drafts | Data contract and data-ownership ADRs before ownership is settled |

### Fast batch

When `plan/.run-speed` holds `fast`, dispatch these batches in order, each in one message. Within a batch, every unit writes its own files.

1. After the story map pass: one unit per requirement file for an independent story, plus one unit for scope, risk register, and domain glossary.
2. After the requirements: one unit per ADR for an independent decision, plus one unit per component manifest draft.
3. Inline: the execution plan, then the consistency check and the phase end.

At `standard`, the table above applies.

Out-of-scope discoveries by a dispatched subagent go straight to `plan/backlog/` per the dispatch standard's filing clause.

## Waved features

When the confirmed design groups features into waves:

- Produce artifacts for the current wave only. Later waves may change.
- Suffix wave artifacts, for example `execution-plan-wave-2.md`. Reference prior-wave manifests and contracts rather than re-specifying them.
- The glossary and risk register are cumulative. Add entries each wave and never remove prior ones. Risks remain unless explicitly mitigated.
