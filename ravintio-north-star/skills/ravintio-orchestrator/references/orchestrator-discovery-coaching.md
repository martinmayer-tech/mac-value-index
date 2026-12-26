---
title: "Orchestrator reference: Discovery openers"
summary: "The Opening Briefing and the Decomposition sizing rules."
status: "active"
version: "1.0.0"
---
# Orchestrator reference: Discovery openers

> Moved verbatim from `SKILL.md`. Read this file before you act on the topic. The Pack Index in `SKILL.md` lists the trigger.

### Opening Briefing

On a fresh start (no resume detected), open with:

```
P0 Discovery: Starting

<!-- rule: orc-pipeline-line --> Pipeline: P0 Discovery -> P1 Plan -> P2 Implement -> P3 Validate and Accept -> P4 Ship

Tool detected: {tool name or "unknown"}
Hooks status:
  - gate-write (PreToolUse): {registered / not registered / unknown}
  - check-design (UserPromptSubmit): {registered / not registered / unknown}

{If any hook is not registered:}
  Enforcement hooks not detected. Run: ./ravintio-north-star/setup.sh {tool}
  Until hooks are registered, scope enforcement is instruction-based only.

Reading the north star and the roadmap row…
```

Detect the tool from `CLAUDE_CODE_*` env vars or a `.claude/` directory. Check hook registration by looking for `gate-write` in `.claude/settings.json`. Read `plan/north-star.md` and the roadmap row before the self-check begins.

### Decomposition

Size each release against a point budget. The budget comes from the optional `releaseSize` field in `product.yml`. If `releaseSize` is absent, use `medium`.

| `releaseSize` | Budget (points) |
|---------------|-----------------|
| `small` | 4 |
| `medium` (default) | 8 |
| `large` | 14 |

Estimate a size class for each candidate requirement from the files it is likely to touch.

| Class | Files touched | Points |
|-------|---------------|--------|
| S | 1 to 2 | 1 |
| M | 3 to 6 | 2 |
| L | 7 or more | 4 |

Pick a fill from the backlog up to the budget. If the candidates exceed the budget, split the feature and add the rest to the roadmap. If `releaseSize` holds an unknown value, note it in `discovery.md` and use the `medium` budget.

<!-- rule: oa-orch-waves --> With more than 5 or 6 features, group them into waves. Each wave is a separate pipeline run that reads the prior wave's manifests rather than its code. For multi-component work in one repository, follow `ravintio-north-star/standards/monorepo-standards.md`. When two components need the same data, one owns it and the other consumes it through a defined interface. Shared writes are a Hard Limit violation: redesign.

### Question form

<!-- rule: question-open -->
A run asks the human one routine question: the north star, in plain text. Never invent options for it. An exception stop prints its own message with the options it names.
