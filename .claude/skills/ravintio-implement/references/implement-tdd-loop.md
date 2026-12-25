# Implement reference: TDD inner loop

> Read this file before you run a unit that is not inline. The text moved verbatim from `SKILL.md` (ADR-0038).

## TDD inner loop

<!-- rule: piv-implement-impact-suites-first --> Run the suites that `## Test impact` names before the full suite. A failure there costs seconds, not a full run.

For each functional requirement, orchestrate three subagents in sequence. This is the mandatory implementation discipline.

<!-- rule: piv-implement-tdd-loop-block -->
```
for each requirement:
  attempt = 0
  repeat:
    attempt++
    1. dispatch ravintio-test-writer  -> wait for RED (non-zero exit)
    2. dispatch ravintio-implementer  -> wait for GREEN (zero exit)
    if GREEN:
      3. dispatch ravintio-refactor   -> wait for affected-tests GREEN
      4. run the improvement loop     -> up to 2 cycles
      break
    else if attempt >= 5:
      ESCALATE with the 5-attempt exception stop. Do not proceed to the next requirement.
```

<!-- rule: piv-implement-model-tiers --> Pass each dispatch the `model` from that skill's own `recommended_model` field. If a haiku unit fails twice, retry that unit on `sonnet`. The two haiku failures count toward the five attempts, and the five-attempt escalation stays the same.

After 5 failed attempts on one requirement, emit `P2 Implement: Blocked: {requirement} still fails after 5 attempts. Review the escalation and choose the next step.` and stop. Then report the requirement ID, the test file, what each attempt tried, and why it stayed RED. Add your root-cause assessment and a recommended action. Wait for human direction.

Every requirement must have a mapped test whose name includes the requirement ID (for example `describe('req-001-auth: login flow', ...)`). Write E2E tests for critical user flows named in the acceptance criteria. Write to disk after each subagent, and mark each one per "Progress Markers and Interrupted Units" in `ravintio-north-star/standards/agent-dispatch-standards.md`. Do not accumulate work in memory across requirements.

## Improvement loop

<!-- rule: piv-implement-improvement-loop --> After refactor confirms affected-tests GREEN, run up to 2 cycles per requirement, as `## Improvement loop` in `ravintio-north-star/standards/agent-dispatch-standards.md` describes. Each cycle dispatches a fresh-context reviewer, then ravintio-refactor in improvement mode with its finding, and appends an `Improve:` marker. The loop stops early on `no change worth making`.

<!-- rule: implement-non-inline-subagents -->
- **A unit that is not inline still runs the test-writer, implementer, and refactor subagents.** The loop in `references/implement-tdd-loop.md` applies to it unchanged.
