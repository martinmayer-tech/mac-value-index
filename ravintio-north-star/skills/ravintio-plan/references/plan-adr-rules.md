# Plan reference: ADR rules

> Read this file before you write an ADR. The `ravintio-plan` `SKILL.md` points here from its Pack Index.

## ADR rules

A decision needs an ADR when it meets any of these criteria:

- **Costly to reverse** - database engine, ORM, auth strategy.
- **Crosses components** - sync vs async communication, shared types, event schema.
- **Constrains future work** - deployment topology, provider lock-in, data partitioning.
- **Deviates from the declared stack** - any library or compute model not in the design. A library or service that is not on the approved list needs its own ADR. The agent adds it to the `Approved dependencies` field of `design.md`. A library that breaks a north-star limit takes the north-star conflict stop.
- **Security trade-off** - session storage, token expiry, CORS configuration.
- **Data ownership assignment** - every data ownership mapping gets an ADR.

No ADR for decisions already mandated by the requirements, direct consequences of the stack declaration, or single-component implementation details. Write one ADR recording the stack choice itself, referencing the design.

- Follow `ravintio-north-star/templates/adr.template.md`. Be specific. Vague ADRs are useless.
- <!-- rule: shp-plan-adr-reserve --> Reserve each number with `node ravintio-north-star/scripts/reserve-id.mjs --file docs/adr/.next-id`. Commit the counter on its own, before the ADR.
- <!-- rule: shp-plan-adr-write --> Write the ADR to `docs/adr/{NNNN}-{slug}.md` with status `proposed`. Ship sets it to `accepted`. Name its component in the `Component` field.
- <!-- rule: shp-plan-oldest-shell --> If an ADR picks a shell feature, add a line `Oldest shell: {shell and version}` and check that the feature exists there. Check 9 enforces it.
- Consequences include at least one positive and one negative.
- <!-- rule: shp-plan-adr-superseded --> If a decision supersedes a prior ADR, the new ADR names the one it replaces. Add a `## Revision` section to the prior one that says `Superseded by {number}`. Never edit its original text. Nobody deletes an ADR.
