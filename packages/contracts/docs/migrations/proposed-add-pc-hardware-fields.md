# Migration proposal: add PC hardware fields

- **Change:** `listingSchema.chipId` becomes nullable. Add optional `cpuId` and `gpuId`. `resultListingSchema.chip` becomes nullable. Add optional `parts` on result listings and `pcParts` on results.
- **Kind:** additive. Two fields widen to nullable. No drop or rename.
- **Data rewrite:** none. Committed snapshots and results parse unchanged.
- **schemaVersion:** stays 1.
- **Decision:** ADR-0013, decided by the agent.
- **Rollback:** remove the new fields and restore the required types. No committed data uses them until a PC source row.
