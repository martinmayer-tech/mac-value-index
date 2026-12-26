# Implement reference: scratch files

> Read this file before you write a scratch file or a temp folder. The `ravintio-implement` `SKILL.md` points here from its Pack Index.

- **Scratch files** go under `$RAVINTIO_STEP_TMP` when the driver sets it, and under `$TMPDIR` otherwise. The Bash tool replaces `$TMPDIR` and keeps `$RAVINTIO_STEP_TMP`. Never write to a hard-coded `/tmp` path, and never delete a path outside the repo. A suite that makes a temp folder removes it with a trap on `EXIT` (rule `scratch-under-tmpdir` in `ravintio-north-star/standards/testing-standards.md`).
