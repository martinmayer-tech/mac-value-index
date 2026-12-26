# Changelog (0000002-cross-platform-benchmarks, 26 DEC 2026)

**Feature:** cross-platform-benchmarks
**Version:** 0.3.0
**PR:** [#17](https://github.com/martinmayer-tech/mac-value-index/pull/17)

## What changed

- `@mvi/contracts` gains `pcPartsFileSchema` and `pcPartsWantedSchema`.
- The backend gains a Notebookcheck CPU and GPU parser and the `pnpm backend parts` command.
- `pnpm backend validate` checks `data/pc-parts.json` and `data/pc-parts-wanted.yaml` when they exist.
- `data/pc-parts.json` holds 15 laptop CPUs and 12 laptop GPUs, each with a Geekbench 6 score and its source page.

## Why

PC listings need CPU and GPU scores from the benchmark family that Macs use. Notebookcheck publishes Geekbench 6 averages for Apple, Intel, AMD, Qualcomm, and NVIDIA parts. Geekbench Browser blocks bots, so the project cannot use it (ADR-0007).

## Deviations

- lint-staged rejects a RED test that imports a missing module. REQ-001 RED and GREEN share one commit.
- The parsers take no `url` argument, so REQ-002 now names `parse(html)` only.
- The data contract listed M-002 as `proposed`. It now reads `applied`.

## Validation results

- Local CI: lint, type-check, 287 tests, validate, determinism, build, site checks, and audit all pass.
- Live run: 27 of 27 seeded parts scored in 28 requests.
- No diff in `results/`, so Mac rankings stay identical.

## Skipped phases

None
