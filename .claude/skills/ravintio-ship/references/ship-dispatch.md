# Ship reference: Parallelism and fast batch

> Read this file before you dispatch a subagent, or when `plan/.run-speed` holds `fast`. The text moved verbatim from `SKILL.md` (ADR-0038).

## Parallelism

Ship steps run in order, because most steps read the one before.

### Fast batch

Ship has no fast batch. Its steps run in order at both speeds, because each step reads the one before.
