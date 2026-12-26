# Plan reference: Pass signal paths

> Read this file when a requirement judges another component by its exit code or another pass signal. The text moved verbatim from `SKILL.md` (ADR-0038).

## Pass signal paths

<!-- rule: piv-plan-pass-signal-when --> Run this step when a requirement judges another component by its exit code or another pass signal. Skip it otherwise.

<!-- rule: plan-pass-signal-paths -->
1. Name the pass signal, such as exit 0 or exit 2.
2. List each path that produces it. Include the failure paths of any launcher between the check and the component. An example is a launcher that exits with the pass code when it cannot run the component.
3. Write one acceptance criterion for each path. A path that is a failure must fail the check.
4. Write the list under `## Pass signal paths` in the execution plan.
