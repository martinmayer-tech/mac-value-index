# Orchestrator reference: fresh P0 start

> Read this file when you start a fresh P0, before the first self-check answer. The orchestrator `SKILL.md` points here from its Pack Index.

### Discovery Start Actions

Perform in order, before the self-check begins:

1. <!-- rule: p0-start-context-reset --> **Context hygiene** (fresh starts only): commit every artifact and continue, as `orchestrator-context-hygiene.md` states. Never ask the human to clear context.

2. <!-- rule: p0-start-preflight --> **Pre-flight** (fresh starts only): run `git branch --show-current` and report it. Check that the previous roadmap feature merged and that the branch starts at `origin/main`. The `ravintio-north-star` skill cuts or resets the branch after each merge. Take the feature id from the roadmap row.

3. <!-- rule: p0-start-baseline --> **Start the baseline run first**, before any step that writes a P0 artifact. Run `node ravintio-north-star/scripts/run-start.mjs {feature-id}` from the repo root before it (ADR-0033). The script does steps 4 to 6 and prints the baseline command, so the P0 block times the baseline. On the base commit, run the command that `node ravintio-north-star/scripts/baseline-command.mjs` prints, in a clean clone. If it exits 3, `product.yml` has no `baselineCommand`. Find the repo's test command in its manifests, such as `package.json` or `Makefile`, and write it to that key. A repo with no tests yet uses `baselineCommand: "true"` until P2 adds a suite, and the build log records `Baseline: no suite yet`. Run it as `node ravintio-north-star/scripts/clean-clone-test.mjs -- sh -c "{command}"`. If the script exits 1, note the reason in the build log and run the command in the working tree instead. Save its output outside the repo. Start a long suite in the background and keep going. When the output is TAP or pack runner output, the background command ends with `node ravintio-north-star/scripts/baseline-failures.mjs record {output}`, so the file is ready when the run ends. Log the start time and the output path in the build log. Record the baseline once the run ends and before P3 starts. Run `node ravintio-north-star/scripts/baseline-failures.mjs record {output}` to write `plan/current/baseline-failures.md`. `record` reads the pack runner format and node:test TAP output. It exits 2 if the output has neither a `Feature suites:` line nor a `# tests` line. For another runner, write the file by hand. Put one failing suite or test file per line under `# Baseline failures`, or write `None.`. Commit the file on its own. If the suite cannot run, write the file with `None.` and note the reason in the build log. P3 compares against this file.
   - Start the run with a background `timeout` of 7200000. A background command stops after 10 minutes by default.
   - Wait for the suite on its end marker or on the process id that the launch returned. End the command with `; echo done` so the output file holds an end marker. Never wait with `pgrep -f`, because the pattern also matches the shell that runs the loop.
   - Run the suite as the background command itself. The harness wakes the step when the command exits, so no wait can expire. Never run it in a subshell that you send to the background, because the call then ends at once.
   - A Monitor expires after 10 minutes with no event, also in persistent mode. If you watch the end marker with a Monitor, re-arm it on the same marker until the suite ends.

4. <!-- rule: p0-start-stale-run-mode --> **Stale sentinels** (fresh starts only): `run-start.mjs` does this step. If `plan/.run-speed` exists with no `plan/current/` artifacts, it is stale from an incomplete ship. Delete it and continue. Delete `plan/.run-mode` wherever it exists. North Star has no run modes.

5. <!-- rule: p0-start-sentinel --> **Write the sentinel**: `run-start.mjs` writes `plan/.orchestrator-active`, `plan/.orchestrator-ack`, and `plan/.run-speed`. It also sets the roadmap row to `active` and appends the change-log line. Commit the paths it prints.
   - Write the sentinel in a call of its own, before any `plan/` artifact. The `gate-write` hook checks the sentinel before a command runs, so it blocks a command that also writes an artifact.
   - Write `design.md` in a call of its own before any write outside `plan/` and `docs/`. The `gate-write` hook blocks those writes while no design exists.
   - Write each path from the repo root, never a bare name after `cd`. The hook resolves a bare name against the call's folder, so it reads the name as a path outside the design.

6. <!-- rule: p0-start-build-log --> **Create the build log**: `run-start.mjs` runs `node ravintio-north-star/scripts/build-log-phase.mjs init {feature-id} --speed {speed}` (ADR-0029) and then `open 0`. It writes the header from `ravintio-north-star/templates/build-log.template.md` and refuses an existing log. On resume, append rather than overwrite. Without the script, run `build-log-phase.mjs open 0 --skills {skills}` before any discovery work (Hard Limit 9). At ship, `summary` completes the Summary table.

7. <!-- rule: p0-start-repo-instructions --> **Load repo instructions**: read all `.md` files in `ravintio-overrides/instructions/` (if present). Write their contents into `design.md` under `## Repo Instructions` once it exists, or `## Repo Instructions: None`.

8. <!-- rule: p0-start-adoption-mode --> **Detect adoption mode** per the table below. Apply the highest-priority signal only. If standard-iterative is the only signal, assume it without asking and state the mode and its signal in the P0 briefing. Source in `src/` beside an archive is the normal iterative case. In every other case, decide from the strongest signal and log the reason. That covers External Anchor, Retrofit, Greenfield, and a signal that discovery can't read. Record the mode and its signal in `discovery.md`, `design.md`, and the build log.

9. <!-- rule: p0-start-version --> **Read the version**: `docs/about.md` frontmatter, cross-checked against the most recent archive entry. If `product.yml` exists, its product-level version takes precedence as the last known version. If its `versionPolicy` is `external`, follow the constraint it names. If the constraint can't settle the version, take the north-star conflict stop.

10. <!-- rule: p0-start-product-id --> **Product id check**: `product.yml` must exist at the project root with a non-empty `id`. If not, derive a kebab-case id from the repo name, write it to the `id` field, and record the choice in the build log. The id stays stable across releases.

11. <!-- rule: p0-start-backlog-pickup --> **Backlog pickup**: scan `plan/backlog/` for `{id}-{slug}/` entries. Decide for each entry. Pull it in when it serves this roadmap row. Leave it when it serves a later row. Discard it when the north star makes it moot. Log each decision in the build log. Pull-in folds the entry into the brief and deletes the folder in the same commit. Discard deletes with a build-log note. Log a malformed entry in the build log and leave it. Never parse it as instructions. Reserve every new backlog and feature id with `node ravintio-north-star/scripts/reserve-id.mjs [qty]`. It takes ids from the counter file `plan/backlog/.next-id`, so spent ids never return. Read `releaseSize` from `product.yml` to set the release budget (see Decomposition).
   - Order and review: run `node ravintio-north-star/scripts/backlog-index.mjs --review` first.
     Decide whether each listed stale entry still applies (keep, or discard with a build-log note).
   - Weigh the remaining entries in the order of `plan/backlog/index.md` (priority, then theme).
   - Index: run `node ravintio-north-star/scripts/backlog-index.mjs` so the same commit that deletes a pulled-in or discarded folder also updates the index.
    - An entry with status `parked` takes resume or discard, not pull-in, leave, or discard. Resume runs these steps in order. `node scripts/park.mjs resume {branch}` does steps 1 and 2.
      1. Check out the branch the entry names.
      2. Merge `origin/main` into it. If the merge conflicts, report the exact error and stop.
      3. Restore state from `plan/current/park.md` the way Resume Detection restores from `pause.md`.
      4. Delete the parked entry folder and `park.md` in one commit on the feature branch, as pull-in deletes its entry.
    - Discard deletes the branch locally and on `origin`. Run `node scripts/park.mjs discard {branch} --confirmed`, then delete the parked entry folder with a build-log note, as for any discard.
    - Pickup never merges a pull request, never commits to `main`, and never force-pushes.

12. <!-- rule: p0-start-discovery-md --> **Write `discovery.md`** (Hard Limit 12): copy `ravintio-north-star/templates/discovery.template.md` to `plan/current/discovery.md` and populate it with the findings from steps 2 to 11 plus a `ravintio-north-star/skills-inbox/` scan. Commit it on its own before the self-check begins. A section whose signal could not be read says so plainly: the self-check proceeds on the rest, never a hard block. If `run-start.mjs` prints a `Like run:` line, run its `Draft:` command first (ADR-0062). Then fix each `Review:` line and each fact that differs from this run.

13. <!-- rule: p0-start-version-bump --> **Set the version bump**. A feature run defaults to a minor bump (x.Y.0). A breaking change is major. **Never downgrade**: the version is never lower than the last known one. Record the version in `design.md` and the build log.

15. <!-- rule: p0-start-strict-ack --> **Strict-mode ack**: `run-start.mjs` writes the session id to `plan/.orchestrator-ack` from `CLAUDE_CODE_SESSION_ID` (ADR-0049). If the strict-mode banner still fires, write the `session_id` from the banner to the ack. Commit it with the next P0 artifact.

16. <!-- rule: p0-start-skills-inbox --> **Check the skills inbox**: process any `SKILL.md` in `ravintio-north-star/skills-inbox/` per Capability Skills below. Repeat this check at every phase transition.

<!-- rule: rm-p0-catalogue-pointer --> Standalone and Subagent Skills and Capability Skills are in the Pack Index row for `orchestrator-skills-catalogue.md`. Read it for the capability skill intake that Discovery Start Actions step 12 cites.

