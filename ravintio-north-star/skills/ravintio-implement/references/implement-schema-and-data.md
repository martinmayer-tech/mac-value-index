# Implement reference: schema, data, and rollbacks

> Read this file before a schema change, a write to stored data, or a rollback. The `ravintio-implement` `SKILL.md` points here from its Pack Index.

- <!-- rule: rm-impl-schema-changes --> **Schema changes.** Write a migration proposal at `src/{component-id}/docs/migrations/proposed-{desc}.md` first. Never modify a schema directly. Decide an additive change yourself and record it in an ADR. A destructive operation (drop column, drop table, rename) always stops with `P2 Implement: Blocked: destructive schema change proposed at {path}. Approve or reject the migration proposal.` This is a hard limit.
- **Data ownership.** Never write to data owned by another component. Create a data contract before writing any schema code for a component that owns data.
- **Rollbacks are human-initiated, never automatic.** No agent rolls back a deployment, migration, or artifact on its own.
