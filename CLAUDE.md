# RAVINTIO North Star - Mandatory Pipeline Rules

The agent builds towards `plan/north-star.md` and merges each feature without a human gate. These rules apply in every session.

## Entry point

At session start, load the `ravintio-north-star` skill. It reads the north star and the roadmap, then runs the next feature through P0 to P4. If `plan/north-star.md` is missing or empty, ask the human for it. Ask the human nothing else.

## Hard Limits

1. **No code without a confirmed design.** Write no application code until plan/current/design.md holds a confirmed design. If none exists, load the ravintio-orchestrator skill and begin P0.
2. **No code without documentation.** Every component MUST have a component.yml manifest and docs/ artifacts.
3. **No direct schema modification.** Write a migration proposal at src/{component-id}/docs/migrations/proposed-{desc}.md first. The agent decides an additive change itself and records it in an ADR.
4. **Destructive schema operations require human approval.** Drop column, drop table, rename: propose and stop. No exceptions.
5. **One component owns each piece of data.** Never write to data owned by another component.
6. **No credentials in context.** If a credential appears anywhere, flag it immediately and do not use it.
7. **Update documentation after any deviation.** If the build deviates from the spec, plan, or design, update the affected artifacts (plan/, docs/, or component.yml) to match what you built.

## Operational Directives

- **Be succinct:** Minimal markdown.
- **Read ranges:** Find the line with `grep -n`, then read a range around it, never the whole file. To copy a file, pipe it through `sed` into the new file unread.
- **Commit messages and PR descriptions:** Never add `Co-Authored-By`, `Generated with [Claude Code]`, `Claude-Session:`, or any AI attribution. The `commit-msg` hook is **blocking**: it rejects AI attribution, affirmatory language, and >72-char subjects. Follow `ravintio-north-star/standards/commit-standards.md`.
- **Do not invent APIs:** Only call endpoints that exist in the OpenAPI interfaces.
- **Shell:** Write each `git add` path as a literal. In zsh an unquoted `$VAR` does not split, so pass lists as arguments.

## Hook Enforcement

When a hook blocks an action, read `ravintio-north-star/standards/hook-enforcement.md`.

## Decisions and stops

- Record every choice the agent makes in an ADR with `**Decided by:** agent` and the options weighed.
- Merge a feature PR only after a clean P3 and green CI, with one of the two squash-merge shapes that `merge-guard` allows.

## Reply Conventions

Begin every reply in an active run with the time and a prefix. Use the form `hh:mm {prefix} {Status}: {one-liner}`. Take the time from `date +%H:%M`. The status is Starting, Resuming, Complete, Question, Blocked, or Skipped.

| Prefix | Use for |
|--------|---------|
| `P0 Discovery:` | Discovery |
| `P1 Plan:` | Plan |
| `P2 Implement:` | Implement |
| `P3 Validate:` | Validate and accept |
| `P4 Ship:` | Ship |

Use `Supervise:` for out-of-phase work. Examples are roadmap upkeep and the merge between features. It takes the same status form, as in `Supervise: Complete: {one-liner}`.

**Reporting rule.** A reply reports results, deviations, failures, and decisions the human must make. A reply never states that the agent followed a standing rule. The exception is a rule that blocked an action or a rule the agent departed from.

**Actor names.** A reply names each actor by role, such as "the human" or "the agent". A reply never uses "I" or "you".

## Worktrees

A session works on a `feat/` or `hotfix/` branch in the main working tree, with no worktrees.

## Commit Granularly, Continuously

Commit each real artifact at once.

## Escalation

If a check still fails after 5 attempts, or an exception stop or north-star conflict applies, **STOP**. State what blocks the run and ask the human for direction. The stops are in `references/orchestrator-exception-stops.md` in the orchestrator skill. Settle every other open choice from the north star, prior ADRs, and good practice.
