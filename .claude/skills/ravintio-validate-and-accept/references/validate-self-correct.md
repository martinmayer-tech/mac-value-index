# Validate reference: self-correct loop

> Read this file when a check fails. The `ravintio-validate-and-accept` `SKILL.md` points here from its Pack Index.

<!-- rule: orc-p3-self-correct --> If a check fails, self-correct: read the error, find the root cause, fix it, re-run. Record each cycle (check, error, root cause, fix, result). For each cycle whose fix touches a requirement's code or test, append `Rework: REQ-{nnn} ({unit}): {reason} ({ISO-8601 timestamp})` to the build log, as `ravintio-north-star/standards/workflow-governance-standards.md` defines. Maximum **5 cycles**. Loop mechanics (state file, run-log records, stop rules, escalation format) follow `ravintio-loop-runner`, with a cap of 5. After 5 failed cycles, STOP and escalate:

```
P3 Validate: Blocked: {check} still fails after 5 attempts. Review the cycle summary and choose the next step.
Failing check: <check>   Error: <exact message>   Attempts: 5/5
Cycle summary: <diagnosis -> fix -> result, per cycle>
Root cause assessment: <code | spec-ambiguity | test-bug | environment | dependency>
Recommended action: <what the human should decide>
```

- **If a failure reveals a requirements ambiguity**, record it in `src/{component-id}/docs/quirks.md` and resolve it from the north star. If the north star can't settle it, take the north-star conflict stop.
