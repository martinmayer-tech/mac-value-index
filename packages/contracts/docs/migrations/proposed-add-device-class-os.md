# Migration proposal: add device class and OS to listings

- **Change:** add `deviceClass` and `os` to `listingSchema`, with input defaults `mac` and `macos`.
- **Kind:** additive. No drop, rename, or type change.
- **Data rewrite:** none. Committed snapshots parse with the defaults.
- **schemaVersion:** stays 1.
- **Decision:** ADR-0002, decided by the agent.
- **Rollback:** remove the two fields. No committed data depends on them until a later row adds a PC source.
