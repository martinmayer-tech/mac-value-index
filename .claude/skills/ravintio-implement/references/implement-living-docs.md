# Implement reference: living docs

> Read this file before you write a doc under `docs/`, a change record, or a backlog entry. The `ravintio-implement` `SKILL.md` points here from its Pack Index.

## Documentation

This phase produces the docs, alongside the code they describe.

Living docs at `docs/` describe the current system state. Update them, do not recreate them, and keep them present-tense. History goes to change records only.

| Living doc | Path | Condition |
|---|---|---|
| Component registry | `docs/component-registry.md` | Always |
| Dependency graph | `docs/dependency-graph.md` | Always |
| Architecture overview | `docs/architecture-overview.md` | Always |
| Decisions index | `docs/decisions-index.md` | Always |
| API index | `docs/api-index.md` | When a component exposes an API |

<!-- rule: docs-impl-manifest --> Before each edit under `docs/`, read the doc's manifest in `docs/manifest/`. Refuse an edit outside its `scope`, and put that content where `out_of_scope` says. State only what is true now, in Simplified Technical English. For a new doc, write the manifest first. Read the matching template before you write a living doc for the first time. If `docs/` is absent, fail with a clear message and do not proceed.

Docs rules:

- Account for every artifact. Produce what is missing, or note a legitimate absence explicitly (for example no data contract when `ownsData: false`).
- Keep cross-references consistent: registry links to each purpose doc, and the dependency graph matches the per-component dependency files.
- Check for drift between spec and implementation: endpoints, glossary terms, component boundaries, data ownership, ADR compliance, and dependency direction. Flag drift, do not silently fix it.
- <!-- rule: oa-impl-iteration-log --> Write the change record at `plan/changelog/{feature-id}-{date}.md` from `ravintio-north-star/templates/iteration-log.template.md`.
- File each deferred item and tech debt row as its own `plan/backlog/{id}-{slug}/entry.md` per `ravintio-north-star/templates/backlog-entry.template.md`.
