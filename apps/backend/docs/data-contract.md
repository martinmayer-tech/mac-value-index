---
title: 'Data Contract - backend'
summary: 'The data files the backend owns, their schemas, and their invariants.'
status: 'active'
version: '0.2.0'
---

# Data Contract - backend

The backend owns every generated data file. `packages/contracts` defines each schema. Every file carries `schemaVersion: 1`.

## Tables

### data/listings/YYYY-MM-DD.json

One snapshot per collect run, validated by `listingSnapshotSchema`. The listing fields below are new in 0.2.0. The other fields are unchanged.

| Column      | Type                                            | Nullable | Default          | Constraints |
| ----------- | ----------------------------------------------- | -------- | ---------------- | ----------- |
| deviceClass | enum `mac`, `laptop-pc`, `desktop-pc`, `server` | no       | `mac` on input   | ADR-0002    |
| os          | enum `macos`, `windows`, `linux`, `none`        | no       | `macos` on input | ADR-0002    |

### results/YYYY-MM-DD/results.json

Validated by `resultsFileSchema`. Each result listing extends the listing, so it holds `deviceClass` and `os`.

### data/chips.json and data/metal-scores.yaml

Unchanged in 0.2.0.

## Invariants

- The listing id hashes seller, model, chip variant, RAM, SSD, and condition only. Device class and OS do not change it.
- The same snapshot and profiles produce byte-identical results.

## Migration History

| ID    | Version | Description                                    | Status   | Destructive |
| ----- | ------- | ---------------------------------------------- | -------- | ----------- |
| M-001 | 0.1.0   | Initial schema                                 | applied  | no          |
| M-002 | 0.2.0   | Add `deviceClass` and `os` with input defaults | proposed | no          |
