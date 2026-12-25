# RAVINTIO North Star

RAVINTIO North Star is the third RAVINTIO product, beside RAVINTIO Framework and RAVINTIO Zero. The human writes a loose north star. The agents plan a roadmap, then design, build, validate, and merge each feature towards it. No phase waits for the human.

## How it works

```mermaid
flowchart LR
    A[Human writes plan/north-star.md] --> B[Agent writes plan/roadmap.md]
    B --> C[Next feature: P0 to P4]
    C --> D[Squash merge after P3 and green CI]
    D --> E{More planned rows?}
    E -- yes --> C
    E -- no --> F[plan/north-star-report.md]
```

- The north star holds a goal, limits, a quality bar, and a status. See `templates/north-star.template.md`.
- The agent confirms each design against the north star. `gate-write` blocks code until it does.
- Every agent choice gets an ADR with `**Decided by:** agent`.
- `merge-guard` allows the agent's merge in two exact squash-merge shapes and blocks every other merge.
- The loop stops only for an exception stop or a north-star conflict.

## Start

1. Run `./ravintio-north-star/setup.sh claude-code`.
2. Copy `templates/north-star.template.md` to `plan/north-star.md` and fill it in.
3. Open Claude Code and say "Run the RAVINTIO North Star loop."

See [getting-started.md](getting-started.md) for the full steps and [pipeline-reference.md](pipeline-reference.md) for the phases.

## Tests

```bash
node --test "ravintio-north-star/tests/*.test.mjs"
```

## Lineage

North Star derives from RAVINTIO Zero 0.189.0, upstream commit `9c3e981`. The cut removed initiatives, pack migrations, evals, and the postmortem and retrospective skills. North Star then removed the run modes and every human gate, and added the outer loop.
