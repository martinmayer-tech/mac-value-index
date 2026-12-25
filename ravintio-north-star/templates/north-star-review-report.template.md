# North star report: {{goal, short}}

**Date:** {{DD MMM YYYY}}
**Repository:** `{{owner/repo}}`
**North star:** {{goal, one line}}
**Status:** achieved at {{ISO-8601 time}}

> North-star Step 6 fills this template. Take every number from the roadmap, the archives, `docs/adr/`, the build logs, or the backlog. If no source holds a number, write `not recorded`. Name actors by role.

## Result

{{One or two sentences: what is now on `main`, against the goal.}}

| Feature | Backlog | PR | CI | Version |
|---|---|---|---|---|
| {{feature id}} | {{backlog ids, or none}} | {{#n}} | {{CI duration, or not recorded}} | {{version}} |

## Run flow

```mermaid
flowchart LR
    NS[North star] --> RM[Roadmap]
    RM --> F[P0 to P4 per feature]
    F --> PR[PR and green CI]
    PR --> SQ[Agent squash]
    SQ --> RS[Close-run wait, branch reset]
    RS --> RM
    RM -->|no planned row| LE[Loop end]
```

## Loop tail

After the final merge, meter the last archived run with `node ravintio-north-star/scripts/token-meter.mjs plan/_archive/{{last run}}/build-log.md --until now`. Its post-merge row covers the loop end through the final merge. With no archived run, write `not recorded`.

| Responses | Total tokens | Share of the run with the tail |
|---|---|---|
| {{post-merge responses}} | {{post-merge total}} | {{post-merge total / total}} |

## What changed

- **{{feature}}:** {{one line per visible change}}

## Evidence from live runs

- {{Each rule or script that ran live, with what it showed}}

## Decisions

| ADR | Title | Decided by |
|---|---|---|
| {{ADR-NNNN}} | {{title}} | {{agent or human}} |

## Departures from the rules

{{Each deviation from a changelog and each skipped rule, with its cause and fix. Or "None".}}

## Not verified

{{Each criterion that did not run live, with the reason. Or "None".}}

## Stops

{{One line per `Blocked:` stop, or "None".}}

## Open backlog

| Id | Entry | Priority |
|---|---|---|
| {{id}} | {{title}} | {{priority}} |

## Next step

{{How the human restarts the loop, and a suggested next goal from the open backlog.}}
