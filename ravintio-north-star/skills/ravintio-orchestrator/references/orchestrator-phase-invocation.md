# Orchestrator reference: phase invocation

> Read this file before you invoke P1, P2, P3, or P4. The orchestrator `SKILL.md` points here from its Pack Index.

## Phase Invocation (P1 to P4)

Conventions for every downstream phase:

- <!-- rule: phase-build-log-first --> **Build log first:** the `next` command below opens each block before any phase work (Hard Limit 9). `build-log-phase.mjs open {n} --skills {skills}` opens one alone. It writes the `### P<n>: {Phase Name}` block and refuses while another block is open. Add a log line with `build-log-phase.mjs line {text}`.
- <!-- rule: phase-load-skill --> **Load the phase skill before acting.** Read it in full first. Load it in the same response as the `open` command, because the skill load needs no output from that command.
- <!-- rule: phase-light-run --> **Light run:** on `Track: light`, follow the `Light run: P1 to P4` section of `orchestrator-light-discovery.md` in place of `ravintio-plan`, `ravintio-implement`, `ravintio-validate-and-accept`, and `ravintio-ship`. If a check fails, a hook blocks, or the run needs a subagent, load that phase's skill and follow it from there (ADR-0072).
- <!-- rule: phase-commit-artifacts --> **Commit** all new artifacts before the phase ends.
- <!-- rule: phase-push-cadence --> **Push cadence:** push the feature branch at each phase end. A failed push is an exception stop (see Exception Stops).
- <!-- rule: phase-skills-inbox --> **Skills inbox:** re-check at each transition.
- <!-- rule: phase-run-speed --> **Run speed:** read `plan/.run-speed`. At `fast`, dispatch the phase's fast batch.
- <!-- rule: phase-close-block --> **Close the block:** when a phase completes, run `node ravintio-north-star/scripts/build-log-phase.mjs next {n} --skills {next skills}`. It closes P{n} and opens P{n+1} in one call. Add `--agents`, `--mcp`, or `--batches` for any count above 0. After P4 work, `summary` closes P4 instead. It reads the clock, fills `End`, `Wall clock`, and `Wall clock (s)`, and adds a `Complete: P<n> ({time})` line. Never type a time.
- <!-- rule: phase-start-time-check --> **Start time:** write the block with the `Start` time you read when the phase begins. `build-log-check.mjs` fails a `Start` later than the first artifact commit of that phase and names the phase.

No phase stops for the human. Each phase checks its own end condition and moves on. Exception stops still apply.

| Phase | Invoke | End condition |
|-------|--------|---------------|
| P1 Plan | ravintio-plan | Artifact set complete and the consistency check clean |
| P2 Implement | ravintio-implement | Implementation matches the spec, docs land with code, and the full suite passes |
| P3 Validate and Accept | ravintio-validate-and-accept | CI green, a clean security review, and acceptance evidence |
| P4 Ship | ravintio-ship | Archive, build report, changelog, version, PR, green CI, and the squash merge |

<!-- rule: phase-context-clear --> **Context size.** If the context passes about 150,000 tokens at a phase end, commit every artifact before the next phase. The `plan/current/` artifacts then carry the state, so a host compaction or a human clear loses none. Resume Detection continues from the build log. See `orchestrator-context-hygiene.md`.

<!-- rule: phase-before-p2 --> **Before P2:** check the declared stack against installed capability skills and load relevant ones. Then apply subagent decomposition for every requirement. Consult `## Skill Map` in `design.md` for the best-fit skill, select the model tier, and dispatch per the dispatch standards below.

<!-- rule: phase-after-p4 --> **After P4:** hand control back to the `ravintio-north-star` skill. It resets the branch and picks the next roadmap feature.

<!-- rule: phase-merge-agent --> **Merge.** The agent merges its own PR after a clean P3 and green CI. It uses one of the two squash-merge shapes that `merge-guard` allows, as a command on its own. The agent never commits to `main` directly.
