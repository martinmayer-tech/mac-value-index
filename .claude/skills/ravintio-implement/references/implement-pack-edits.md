# Implement reference: pack edits

> Read this file when a unit changes a pack skill or hook. The `ravintio-implement` `SKILL.md` points here from its Pack Index.

<!-- rule: implement-local-copy -->
- **Copy pack edits to the local copy.** If a unit changes a file under `ravintio-north-star/skills/` or `ravintio-north-star/hooks/enforcement/`, copy it to the same path under `.claude/`. Claude Code runs the `.claude/` copy, so the copy must match before the next tool call. P3 diffs the trees.
