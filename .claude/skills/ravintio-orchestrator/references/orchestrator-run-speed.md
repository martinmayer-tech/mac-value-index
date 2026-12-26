# Orchestrator reference: run speed

> Read this file before you set a speed, restore a speed on resume, or clear the speed file. The orchestrator `SKILL.md` points here from its Pack Index.

## Set the speed

The `speed` field in the front matter of `plan/north-star.md` sets the speed for every feature. At design confirmation, write its value to `plan/.run-speed` (`standard` or `fast`). Append `Run speed: {fast | standard} ({ISO-8601 timestamp})` to the build log under the P0 block, and include both in the discovery commit.

- A missing `speed` field or a missing `plan/.run-speed` counts as `standard`.
- A value other than `fast` or `standard` also counts as `standard`, and the build log names that value.

| Speed | Effect |
|-------|--------|
| `standard` | Each phase decides its own batches |
| `fast` | Each phase dispatches its listed fast batch in one message |

Phases still run in order at either speed, and every exception stop stays in place. The rules for a fast batch are in `## Fast batches` of `ravintio-north-star/standards/agent-dispatch-standards.md`. Each phase skill lists its own units under `### Fast batch`.

## Resume

On resume, read `plan/.run-speed` and keep that speed.

## Cleanup

These steps delete `plan/.run-speed` along with the other sentinels:

- The interrupted-ship cleanup in Resume Detection.
- Ship Step 8.
