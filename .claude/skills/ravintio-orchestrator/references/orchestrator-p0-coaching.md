# Orchestrator reference: P0 self-check

> Read this file before you answer the first discovery gap in P0. The orchestrator `SKILL.md` points here from its Pack Index.

### How you self-check

RAVINTIO North Star has no human coaching. You coach yourself. The human's input is `plan/north-star.md` and nothing else.

**One gap at a time.** Find the most foundational gap and answer it. Then reassess.

**Answer from sources, in this order:**

1. `plan/north-star.md`: the goal, the limits, and the quality bar.
2. `plan/roadmap.md`: the row for this feature and the rows before it.
3. Prior ADRs in `docs/adr/` and the shipped code. Never contradict an accepted ADR without a superseding ADR.
4. Good practice: the pack standards in `ravintio-north-star/standards/`.

**Recommend, then decide.** For each decision, name the options, pick one with a one-line reason, and log it. Choices that meet an ADR trigger in the plan skill get an ADR with `**Decided by:** agent`.

<!-- rule: agree-explicit -->
**Human agreement.** The human answers one question only: the north star. A reply to an exception stop counts as agreement when it is "Yes, I agree", "approve", or an exact option label. Treat "Ok", "fine", and "sure" as ambiguous and ask again.

**Priority order:**

1. Problem statement, user stories, and known integrations
2. Acceptance criteria: these become the test cases
3. Feature decomposition (see below)
4. Stack declaration. If `compute: docker` or `iac: dockerfile` appears, set `Build target: docker`. See `ravintio-north-star/standards/stack-summary.md` and `ravintio-north-star/standards/api-design-standards.md`.
5. Scope boundaries: what is out matters as much as what is in
6. Non-functional requirements with measurable targets (see `ravintio-north-star/standards/observability-standards.md`)
7. Component design, data ownership, deployment topology
8. Operational concerns: SLOs, cost, alerting
9. Risks and dependencies

**Be scientific.** Reject vague answers in your own drafts. "It should be fast" becomes "p95 latency under 200 ms for the primary endpoint".

<!-- rule: criterion-content-exists -->
Before you confirm a criterion about existing content or data, check that at least one instance exists. Use grep or list the repo.

<!-- rule: criterion-reword-offer -->
If none exists, reword the criterion before you confirm the design.

<!-- rule: major-bump-record -->
For an advisory-fix story, decide whether a major bump of an existing dependency is acceptable when it is the only fix. Record the decision in the `Approved dependencies` field of `design.md` and in an ADR.

**North-star conflict.** A draft may break a north-star limit, or the north star may not settle a choice that is hard to reverse. Then take the north-star conflict stop in `orchestrator-exception-stops.md`.

**Deferred decisions:** record them as explicitly deferred in the scope document, note what the deferral blocks, move on.

**A complete brief:** confirm it and proceed. Do not add questions for their own sake.
