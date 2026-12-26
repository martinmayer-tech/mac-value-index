# Plan reference: Conditional artifacts

> Read this file when the feature brief or the confirmed design holds a trigger for a conditional artifact. The text moved verbatim from `SKILL.md` (ADR-0038).

<!-- rule: orc-plan-conditional-set --> **Conditional set - produced only when its trigger holds.** The feature brief declares a trigger, or you infer one from a stated property of the confirmed design, never from feature size or story count. Absent a trigger, omit the artifact entirely. No empty or N/A placeholder files.

| Artifact | Path | Trigger |
|---|---|---|
| OpenAPI specification | `plan/current/openapi-spec.yaml` | The feature builds or modifies an API. Omit for pure UI, daemons, and libraries |
| Operational model | `plan/current/operational-model.md` | The feature introduces or modifies a deployed runtime service |
| SLO definitions | `plan/current/slo-definitions.md` | A deployed runtime service has a latency, availability, or throughput target in the design |
| Cost model | `plan/current/cost-model.md` | New or materially changed compute, storage, or third-party spend |
| Component manifest | `src/{component-id}/component.yml` | One per component. Populate purpose, scope, risk, and contract from the requirements set. Never modify the pre-seeded `stack` section. `purpose.notResponsibleFor` is mandatory. Leave `contract.consumedBy` empty |
| Data contract | `src/{component-id}/docs/data-contract.md` | One per data-owning component |

- The OpenAPI spec covers every endpoint implied by the requirements. No more, no less. Use OpenAPI 3.1 with JSON Schema bodies. Produce it early, since everything downstream implements against it.
