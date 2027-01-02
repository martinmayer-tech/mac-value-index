# Changelog (0000008-profiles-and-methodology, 02 JAN 2027)

**Feature:** Homelab profile and cross-platform methodology
**Version:** 0.12.0
**PR:** [#27](https://github.com/martinmayer-tech/mac-value-index/pull/27)

## What changed

- A homelab profile ranks listings for an always-on container and VM host. It weights multi-core speed, memory, and storage.
- The 2027-01-02 results gain the homelab ranking. The 3 existing profiles keep every score, rank, and pick.
- The methodology page explains how a PC compares with a Mac and lists the classes shown.
- The methodology intro and home description name PCs, with Macs as today's coverage.

## Why

The north star adds profiles per use case and a cross-platform methodology (ADR-0021).

## Deviations

- The discrete-GPU LLM profile moved to row 0000018. It needs VRAM data and PC listings (ADR-0021).
- Stability spans every profile, so it now counts 3 listings in all 4 top 10s instead of 4 in all 3.
- The Mac regression test rebuilds its baseline with the baseline's own profiles.

## Validation results

- `pnpm ci:local` passed: 356 unit tests, 58 end-to-end tests, Lighthouse, and the audit.

## Skipped phases

None.
