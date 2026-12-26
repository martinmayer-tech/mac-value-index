# Migration proposal: add OpenCL fields

- **Change:** add `geekbench.openCl` on chips and `openCl` on result listing chips, both nullable with default null. Add `gpuBenchmark` on results, default `metal`.
- **Kind:** additive. No drop, rename, or type change.
- **Data rewrite:** none. Older files parse with the defaults.
- **schemaVersion:** stays 1.
- **Decision:** ADR-0010, decided by the agent.
- **Rollback:** remove the fields. Results from 0.4.0 on would need regenerating.
- **Note:** written after 0.4.0 shipped (M-004). The 0000010 run left it out.
