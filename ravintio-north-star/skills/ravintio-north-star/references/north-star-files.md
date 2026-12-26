# North-star reference: loop files

> Read this file before you write `plan/north-star.md`, `plan/roadmap.md`, or `plan/north-star-report.md`. The `ravintio-north-star` `SKILL.md` points here from its Pack Index.

## Files

| File | Owner | Purpose |
|------|-------|---------|
| `plan/north-star.md` | the human | The goal, limits, quality bar, status, and speed. Template: `ravintio-north-star/templates/north-star.template.md` |
| `plan/roadmap.md` | this skill | Ordered features and their status. Template: `ravintio-north-star/templates/roadmap.template.md` |
| `plan/north-star-report.md` | this skill | The final report. Template: `ravintio-north-star/templates/north-star-report.template.md` |

The agent may update `status` in `plan/north-star.md` and nothing else in that file.

- **`north star missing`:** ask one question, then wait. `hh:mm Supervise: Question: Write the north star for this repo: the goal, any limits, and the quality bar.` Write the answer to `plan/north-star.md` from the template, and commit it.

## Loop end after a re-measure row

If the last shipped row is a re-measure, draft the records in one call after the merge record. Run `node ravintio-north-star/scripts/remeasure-draft.mjs {feature-id} --pr {n} --body {file}` (ADR-0073). Keep `{file}` in the scratchpad.

- The script appends the re-measure section to `plan/token-baseline.md`.
- It adds the run's rows, the `**Achieved:**` time, and the results bullets to `plan/north-star-report.md`.
- It writes the loop-end PR body to `{file}`.

Fix each `Review:` line it prints, then commit the records with the `status: achieved` change. Raise the PR with `--body-file {file}`. If the script exits 2, write the records by hand.
