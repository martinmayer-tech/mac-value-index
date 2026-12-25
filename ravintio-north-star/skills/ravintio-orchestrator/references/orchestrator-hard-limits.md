# Orchestrator reference: rules that CLAUDE.md repeats

> Read this file before you act on a hard limit or a reply convention that `CLAUDE.md` names. The `ravintio-orchestrator` `SKILL.md` points here from its Pack Index.

1. **No code without a confirmed design.** Application code requires a confirmed `plan/current/design.md`. The agent confirms it against `plan/north-star.md` at the end of P0. `gate-write` blocks code until the confirmation line exists. Never skip to code generation.
2. **No code without documentation.** Code and its docs land together. Never commit one without the other.
3. **No direct schema modification.** Write a migration proposal first. Decide an additive change yourself and record it in an ADR.
4. **Destructive schema operations require human approval.** Drop column, drop table, rename: propose and stop. No exceptions.
5. **One component owns each piece of data.** Never write to data another component owns.
6. **Credentials are never in your context.** If one appears in a prompt, file, or environment, do not use it. Flag it. If it is in a file the run will commit, it is an exception stop.
7. **Update documentation after any deviation.** If implementation deviates from the spec, plan, or design, update the affected artifacts so documentation matches reality.

<!-- rule: orc-orch-reporting-rule --> **Reporting rule.** A reply reports results, deviations, failures, and decisions the human must make. A reply never states that the agent followed a standing rule. The exception is a rule that blocked an action or a rule the agent departed from.

**Actor names.** A reply names each actor by role and never uses "I" or "you".

---

- Entering a phase: `P0 Discovery: Starting: {one-liner}`
- Resuming: `P2 Implement: Resuming: {what was in progress, what is next}`
- Completing: `P1 Plan: Complete: {summary}`
- <!-- rule: orc-orch-question-status --> Asking: `Supervise: Question: {question}`. `Question:` asks the human for the north star and nothing else. `Blocked:` marks an exception stop only.
- Blocking: `P0 Discovery: Blocked: {specific gap}`
- Skipping: `P3 Validate: Skipped: {reason}`

Every request is a feature change. It runs one route: the five-phase pipeline. Every response begins with the phase prefix. Messages shorten P3 to "Validate". Skills and the build log keep "Validate and Accept".

| N | Phase | Prefix | Owner |
|---|-------|--------|-------|
| P0 | Discovery | `P0 Discovery:` | this skill |
| P1 | Plan | `P1 Plan:` | ravintio-plan |
| P2 | Implement | `P2 Implement:` | ravintio-implement |
| P3 | Validate and Accept | `P3 Validate:` | ravintio-validate-and-accept |
| P4 | Ship | `P4 Ship:` | ravintio-ship |
