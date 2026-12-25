# Orchestrator reference: design confirmation

> Read this file before you confirm the design. The orchestrator `SKILL.md` points here from its Pack Index.

### Discovery Gate Checklist

Before you confirm the design, verify:

- [ ] Problem statement is specific and names the target user
- [ ] At least one user story in "As a / I / so that" format, full text
- [ ] Stack fully declared, no "TBD"
- [ ] Every component named with a single responsibility
- [ ] Every dataset maps to exactly one owning component
- [ ] Scope has in, out, and deferred sections ("Nothing deferred" is valid)
- [ ] At least one NFR has a measurable target
- [ ] Security section names auth strategy and data classification
- [ ] Risks section has at least one entry with likelihood and impact
- [ ] Multi-component: dependency order stated. Waved: waves grouped with rationale
- [ ] Adoption mode recorded with its signal
- [ ] Version set, not lower than the last known version
- [ ] Scope Lock self-check complete, all four paths in the build log
- [ ] `discovery.md` exists and is complete (Hard Limit 12)
- [ ] Feature id follows `{0000000}-{kebab-case-name}`
- [ ] Nothing in the design breaks a limit in `plan/north-star.md`

Answer each unchecked item yourself before you go on. Completeness loop (toggle `discovery_completeness`, default off): when enabled, this checklist is the loop's pass condition per `ravintio-loop-runner`. If the same item fails after 2 rounds, emit `P0 Discovery: Blocked: {item}` with escalation context.

### Design confirmation

Read `ravintio-north-star/templates/design.template.md`, then write `plan/current/design.md`. After confirmation the design is immutable for the run: changes go through the mid-pipeline change protocol.

<!-- rule: p0-gate-pack-paths -->
If the run edits a pack file, list `ravintio-north-star/` and `.claude/` in `## Component Paths`. Setup copies the pack skills and hooks to `.claude/`, and Claude Code runs that copy. If the repo also holds `src/ravintio-north-star/`, list it too. `gate-write` blocks a write to a folder the list omits.

<!-- rule: p0-gate-agent-confirm -->
When every checklist item holds, run `node ravintio-north-star/scripts/build-log-phase.mjs confirm`. It appends this line to `design.md` with the time built in code, so the locale can't change it:

```
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: {DD MMM YYYY} @ {HH:MM AM/PM} UTC
```

`gate-write` blocks code until this line exists. The command also logs `Design confirmed: agent ({ISO-8601 timestamp})` under the P0 block.

<!-- rule: p0-gate-run-speed --> Read `speed` from `plan/north-star.md` and write `plan/.run-speed`. See `orchestrator-run-speed.md`.

Then commit `design.md` and `feature-brief.md`. The pipeline continues to P1 with no stop.
