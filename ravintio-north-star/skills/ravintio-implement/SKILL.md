---
name: ravintio-implement
description: Implements requirements with tests and documentation landing together through the TDD loop. Invoked during the implement phase.
---

# RAVINTIO - implement

> You build what the plan describes. Code, tests, and docs land together.

<!-- rule: orc-prefix-p2 --> **Prefix.** Begin every reply with `P2 Implement:`, in the form `{prefix} {Status}: {one-liner}`, as in `P2 Implement: Starting: {one-liner}`.

**Times.** Read every time you log with `date -u +%Y-%m-%dT%H:%M:%SZ` and never type one. `build-log-check.mjs` fails a time later than its commit.

**Pack files.** Read each of these from the pack folder before the step that uses it:

- `ravintio-north-star/templates/component.template.yml`
- `ravintio-north-star/templates/data-contract.template.md`
- `ravintio-north-star/standards/code-quality-standards.md`
- `ravintio-north-star/standards/testing-standards.md`
- `ravintio-north-star/standards/build-target-standards.md`

## Pack Index

| Before you act on… | Read first |
|--------------------|------------|
| The design declares `Build target: docker` | `references/implement-docker.md` |
| Adding a library or service, or writing a dependency manifest | `references/implement-dependencies.md` |
| Any unit that is not inline | `references/implement-tdd-loop.md` |
| Dispatching a subagent, or the `fast` speed | `references/implement-dispatch.md` |
| A component under `src/` | `references/implement-component-docs.md` |
| Before a schema change, a write to stored data, or a rollback | `references/implement-schema-and-data.md` |
| Before you write a doc under `docs/`, a change record, or a backlog entry | `references/implement-living-docs.md` |
| When a unit changes a pack skill or hook | `references/implement-pack-edits.md` |
| When the build deviates from the spec, plan, or design | `references/implement-deviation.md` |
| Before you write a scratch file or a temp folder | `references/implement-scratch-files.md` |

## Input

Read only what the current unit needs. Never read the whole `plan/` folder.

- Component manifest at `src/{component-id}/component.yml`. Read the frontmatter first to decide whether you need the body.
- Execution plan at `plan/current/execution-plan.md` for the architecture overview.
- Requirements at `plan/current/requirements/*.md`. Read only the requirement file you are actively implementing.
- OpenAPI specification at `plan/current/openapi-spec.yaml` (if applicable).
- Domain glossary at `plan/current/domain-glossary.md`. Use its terms in code, comments, file names, and variable names.
- Data contracts at `src/{component-id}/docs/data-contract.md` (if they exist).

Check whether capability skills exist for the declared stack and load them alongside this skill.

## Outputs

For each component at `src/{component-id}/`, build application code, shared types and validation schemas, and unit tests for pure functions. Also build integration tests for endpoints, contract tests for cross-component interfaces, and declared infrastructure. Documentation for the component lands in the same phase.

<!-- rule: ob-implement-resolver --> Read any other standard or template through the resolver: `node ravintio-north-star/scripts/resolve-override.mjs {standards|templates} {file}`. See `ravintio-north-star/standards/archetype-standards.md`.

## Inline units

<!-- rule: implement-inline-unit -->
- **An inline unit runs the TDD loop in your own context.** It is a unit of class `content` that applies agreed text or changes one file. Write its failing test, then run `node ravintio-north-star/scripts/build-log-mark.mjs RED {unit}`. Make the change, run the test, then run the script with `GREEN {unit}`. Then run it with `Done {unit} --class content --tier inline --effort none`. The script reads the clock and appends the `RED:`, `GREEN:`, and `Done:` lines, so never type a time. It dispatches no subagent and skips the refactor step and the improvement loop.

<!-- rule: imp-marker-timing --> **Run the unit's check between RED and GREEN.** A code unit runs its failing test. A docs unit runs a test that reads the doc, or the docs ship check, `node ravintio-north-star/scripts/docs-check.mjs ship --base origin/main`. A GREEN in the same second as its RED waits for the next second.

<!-- rule: orc-impl-rework --> For each attempt on a requirement after the first, append `Rework: REQ-{nnn} ({unit}): {reason} ({ISO-8601 timestamp})` to the build log. Name the unit whose code or test the fix touched. The marker forms are in `ravintio-north-star/standards/workflow-governance-standards.md`.

## Test scope

<!-- rule: implement-affected-tests -->
- **Each cycle runs the affected tests.** A cycle runs the new test and the tests that cover the changed files of the unit. It does not run the full suite.

<!-- rule: implement-docs-check -->
- **Check the living docs before the suite.** If `docs/manifest/` exists, run `node ravintio-north-star/scripts/docs-check.mjs ship --base origin/{base}` after the docs of the last requirement land. Fix each finding before the full suite starts. P4 Step 3 runs the same check again as the last gate.

<!-- rule: implement-full-suite-once -->
- **One full suite run before P2 completes.** After the last requirement is GREEN, write docs before the suite starts. Then start one full suite run in the background with the command that `node ravintio-north-star/scripts/baseline-command.mjs` prints, and change no file until it ends. Fix any failure before you close P2.

<!-- rule: implement-tests-run-line -->
- **Record the tests.** After each cycle, append `Tests run: REQ-{nnn}: {test files} ({ISO-8601 timestamp})` to the build log. After the full run, append `Tests run: full suite: {n} passed, {m} failed ({ISO-8601 timestamp})`.

## Rules

- **No routine questions.** Settle open choices from the north star, prior ADRs, and good practice, and record them in an ADR.
- **Implement against the requirements.** The OpenAPI spec defines the contract. Do not add or remove endpoints. Follow the ADRs. Flag a wrong ADR rather than overriding it silently. Do not introduce technology the stack does not declare.
## Commit cadence

<!-- rule: oa-impl-commit-cadence --> Commit after every requirement's completed TDD cycle at minimum, and after every meaningful artifact write. Never batch changes to the phase end. Each commit carries the code and the docs that describe it together.
