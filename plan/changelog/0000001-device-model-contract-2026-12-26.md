# Changelog (0000001-device-model-contract, 26 DEC 2026)

**Feature:** Platform-neutral device model
**Version:** 0.2.0
**PR:** [#16](https://github.com/martinmayer-tech/mac-value-index/pull/16). The north-star skill sets the link in its post-merge commit.

## What changed

- `@mvi/contracts` exports `DEVICE_CLASSES` and `OPERATING_SYSTEMS`, with zod enums.
- Every listing holds `deviceClass` and `os`. Input defaults are `mac` and `macos` (ADR-0002).
- The four Mac adapters set both fields. The backend raw listing schema requires them.
- `results/2026-12-06/results.json` and the golden file carry the new fields. Rankings, `report.md`, and `ranking.csv` stay the same.
- A Mac regression test compares the latest snapshot's rankings with the committed results.
- `component.yml` for `contracts` and `backend`, a backend data contract, and `product.yml`.
- The repo carries the RAVINTIO pack, the north star, and the roadmap.

## Why

Every later roadmap row adds PCs or servers. Each needs a listing to state its device class and OS first.

## Deviations

- ESLint and Prettier skip the RAVINTIO pack and plan records (ADR-0004).
- Component manifests sit beside the code, not under `src/` (ADR-0003).
- A `parse5` override clears one high advisory (ADR-0005). The human accepted two `domutils` advisories until `cheerio` updates (ADR-0006).

## Validation results

- 270 tests pass, up from 255.
- Local CI passes: lint, type-check, validation, determinism, build, links, HTML, Lighthouse, 38 end-to-end tests, and the audit.
- A live Hoxton Macs collect gave 149 listings, all `mac` and `macos`.

## Skipped phases

None
