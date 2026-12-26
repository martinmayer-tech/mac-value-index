---
title: "ADR 0002: Additive device class and OS fields with input defaults"
summary: "Listings gain deviceClass and os fields. Missing values default to mac and macos on input, so schemaVersion stays 1 and old snapshots stay valid."
status: "accepted"
component: "contracts"
version: "0.1.0"
---
# ADR-0002 - Additive device class and OS fields with input defaults

**Feature:** 0000001-device-model-contract
**Component:** contracts
**Decided by:** agent
**File:** `docs/adr/0002-additive-device-fields.md`
**Date:** 2026-12-25T20:24:54Z

## Context

Every later roadmap row needs each listing to state its device class and OS. The repo holds committed snapshots under `data/listings/` that lack both fields. The north star forbids any change to Mac results without an ADR. Every data file carries `schemaVersion: 1`.

## Decision

- Add `DEVICE_CLASSES` (`mac`, `laptop-pc`, `desktop-pc`, `server`) and `OPERATING_SYSTEMS` (`macos`, `windows`, `linux`, `none`).
- Add `deviceClass` and `os` to `listingSchema` with zod defaults `mac` and `macos`.
- Keep `schemaVersion` at 1. The change is additive, so the agent decides it without a human gate (CLAUDE.md Hard Limit 3).
- Keep the listing id hash inputs unchanged.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Required fields and `schemaVersion` 2, with a script that rewrites every snapshot | Explicit data, no defaults | Rewrites historical research records. Every reader must handle two versions | Changes committed evidence for no reader benefit |
| Optional nullable fields | No defaults to explain | Every consumer must handle null. Null has no meaning for a real listing | Pushes a branch into every consumer |
| Infer the class from `chipId` at read time | No schema change | PCs have no chip id. The rule breaks at row 3 | Does not scale to the goal |

## Affected Components

| Component | Impact |
|-----------|--------|
| contracts | Two new enums and two listing fields |
| backend | Adapters set the fields. Results carry them |
| web | Result listings carry two more fields. No code change |

## Consequences

**Positive:**
- Committed snapshots stay valid with no migration.
- Later rows add classes by setting two fields.

**Negative:**
- A reader of a raw old snapshot must know the defaults, because the file omits them.

**Risks:**
- A future PC adapter forgets to set the fields and gets the Mac defaults. The backend `rawListingSchema` requires both fields to stop this.

## Related ADRs

- 0001 - related-to
