# Implement reference: Dependencies

> Read this file before you add a library or service, or write a dependency manifest. The text moved verbatim from `SKILL.md` (ADR-0038).

<!-- rule: oa-impl-library-standards --> Before writing any dependency manifest, check `ravintio-overrides/library-standards/{language}/prefer-avoid.md`, then the pack's `ravintio-north-star/standards/library-standards/` lists. Substitute preferred alternatives for avoided libraries. If an avoided library has no alternative, record the exception in `src/{component-id}/docs/quirks.md` and escalate. Skip the audit when the lists are stubs. Follow `ravintio-north-star/standards/library-standards/_version-policy.md` for version pinning.

Before adding any library or service, check that it is on the approved list. The list is the `Approved dependencies` field of `design.md`. If it is not on the list, weigh it against the north star's limits and the library standards. Record the choice in an ADR with `**Decided by:** agent` and add it to the list. A library that breaks a north-star limit takes the north-star conflict stop.
