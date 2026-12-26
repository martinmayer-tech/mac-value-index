# Implement reference: Component docs

> Read this file when the run builds or changes a component under `src/`. The text moved verbatim from `SKILL.md` (ADR-0038).

Per-component artifacts at `src/{component-id}/docs/`:

| Artifact | File |
|---|---|
| Component purpose | `purpose.md` |
| Interface contract | `interface-contract.md` |
| Dependencies | `dependencies.md` |
| Data contract (if it owns data) | `data-contract.md` |
| Risk and scope | `risk.md`, `scope.md` |
| Quirks and tech debt (if any) | `quirks.md`, `tech-debt.md` |
| Test coverage summary | `test-coverage.md` |

- **Quirks and tech debt** go to `src/{component-id}/docs/quirks.md` and `tech-debt.md`, mirrored in the `quality` section of `component.yml`. Never silently work around them.
- **Component manifest close-out.** After the build, update `component.yml`: `data`, `quality`, `pipeline`, `metadata`, and `version`.

Build multiple components in dependency order: shared packages, then data owners, then consumers. Finish each component (code, tests, docs) before the next starts. Halt and escalate on a circular dependency.

**Domain context for existing components.** Before changing an existing component, read its `docs/` set: purpose, interface contract, dependencies, data contract, quirks, and tech debt. Assess the blast radius of the change before writing any code.
