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

| Column      | Type                                            | Nullable | Default          | Constraints             |
| ----------- | ----------------------------------------------- | -------- | ---------------- | ----------------------- |
| deviceClass | enum `mac`, `laptop-pc`, `desktop-pc`, `server` | no       | `mac` on input   | ADR-0002                |
| os          | enum `macos`, `windows`, `linux`, `none`        | no       | `macos` on input | ADR-0002                |
| chipId      | slug                                            | yes      | none             | Null for a PC. ADR-0013 |
| cpuId       | slug, optional                                  | no       | absent           | A PC only. ADR-0013     |
| gpuId       | slug, optional                                  | no       | absent           | A PC only. ADR-0013     |

A Mac listing names a chip and no parts. Any other class names both parts and no chip (`hardwareIssues`).

### results/YYYY-MM-DD/results.json

Validated by `resultsFileSchema`. Each result listing extends the listing, so it holds `deviceClass` and `os`.

From 0.5.0 a result listing's `chip` is null for a PC, which carries `parts` instead: CPU and GPU ids, names, scores, and a label. Results carry `pcParts`, the parts used with their sources. Mac-only results leave `parts` and `pcParts` absent. In `ranking.csv` a PC row puts its CPU and GPU label in `chip_family`.

### data/chips.json and data/metal-scores.yaml

In 0.4.0 `geekbench` gains `openCl`, a positive integer or null. Older files default it to null (ADR-0010).

Results gain `gpuBenchmark` (`metal` or `opencl`, default `metal`) and `openCl` on each listing chip (default null).

### data/pc-parts.json and data/pc-parts-wanted.yaml

Added in 0.3.0 (ADR-0007, ADR-0008). Both start at `schemaVersion: 1`.

- `pc-parts-wanted.yaml`: `cpus` and `gpus`, each a list of `{id, url}`. Every `url` is a Notebookcheck page. Humans and the agent edit it.
- `pc-parts.json`: `geekbenchVersion`, `retrievedDate`, `cpus`, and `gpus`. The backend writes it with `pnpm backend parts`.
- A CPU entry holds `singleCore` and `multiCore`. A GPU entry holds `openCl`. Each score is a positive integer or null.
- Every entry holds `id`, `name`, `benchmark`, `sourceUrl`, `retrievedDate`, and `note`. Ids are unique within each list.

## Invariants

- The listing id hashes seller, model, chip variant, RAM, SSD, and condition only. Device class and OS do not change it.
- The same snapshot and profiles produce byte-identical results.

## Migration History

| ID    | Version | Description                                                                      | Status  | Destructive |
| ----- | ------- | -------------------------------------------------------------------------------- | ------- | ----------- |
| M-001 | 0.1.0   | Initial schema                                                                   | applied | no          |
| M-002 | 0.2.0   | Add `deviceClass` and `os` with input defaults                                   | applied | no          |
| M-003 | 0.3.0   | Add the PC parts table and wanted list (new files)                               | applied | no          |
| M-004 | 0.4.0   | Add `openCl` on chips and result chips, `gpuBenchmark` on results, with defaults | applied | no          |
| M-005 | 0.5.0   | Nullable `chipId` and `chip`, optional `cpuId`, `gpuId`, `parts`, and `pcParts`  | applied | no          |
