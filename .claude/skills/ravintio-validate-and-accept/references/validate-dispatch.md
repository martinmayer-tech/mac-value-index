# Validate reference: Parallelism and fast batch

> Read this file before you dispatch a subagent, or when `plan/.run-speed` holds `fast`. The text moved verbatim from `SKILL.md` (ADR-0038).

## Parallelism

<!-- rule: piv-p3-parallelism --> Batch 1 (parallel): lint + typecheck, library audit + semantic check. Batch 2 (after Batch 1 passes): tests. Batch 3: build. Security analyses (dependency audit, secrets scan, input validation scan) run in parallel with each other. Never run tests before typecheck passes, the summary risk rating before all findings are in, or cycle N+1 before N's fix passes verification. File out-of-scope discoveries to `plan/backlog/` per `ravintio-north-star/standards/agent-dispatch-standards.md`.

### Fast batch

When `plan/.run-speed` holds `fast`, dispatch batch 1 in one message:

- Execution verification in one unit.
- The security review in one unit.
- <!-- rule: orc-p3-fast-suite-wait --> The full test suite in the background.
  - Wait for it on its end marker or on the process id that the launch returned. Never wait with `pgrep -f`, because the pattern also matches the shell that runs the loop.
  - Run the suite as the background command itself. The harness wakes the step when the command exits, so no wait can expire. Never run it in a subshell that you send to the background, because the call then ends at once.
  - A Monitor expires after 10 minutes with no event, also in persistent mode. If you watch the end marker with a Monitor, re-arm it on the same marker until the suite ends.

Then run inline: CI checks in order, self-correct cycles one at a time, and the acceptance evidence.

At `standard`, the paragraph above applies.
