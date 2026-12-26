# Validate reference: pack edits

> Read this file when the run changed a pack skill or hook. The `ravintio-validate-and-accept` `SKILL.md` points here from its Pack Index.

   - <!-- rule: p3-local-copy-diff --> **Local copy.** If the run changed a pack skill or hook, run `diff -rq ravintio-north-star/skills .claude/skills` and `diff -rq ravintio-north-star/hooks/enforcement .claude/hooks/enforcement`. Only `.ravintio-manifest` may differ. Copy any other file across, then rerun the diff.
