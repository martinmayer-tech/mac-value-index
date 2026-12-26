# Discovery - 0000010-opencl-gpu-metric

## Findings

- All 22 Mac chips with a Metal score take it from a Notebookcheck GPU page. `data/metal-scores.yaml` holds no entered score.
- On 2026-12-26 each of those 21 Notebookcheck pages also carried a Geekbench 6.7.1 `GPU OpenCL` average. OpenCL covers the same 22 chips as Metal, so no Mac listing loses its GPU score.
- Apple OpenCL averages run at about 60% of Metal, for example M1 7-core GPU 18341 against 30112.
- A dry run of `pnpm backend chips --date 2026-12-06` into a scratch root changed one figure: the M6 12-core GPU Metal average, 101209 to 98364.
- The GPU metric flows through these places:
  - `chip.geekbench.metal` in `data/chips.json`.
  - `classify` in `apps/backend/src/scoring/build-results.ts`.
  - `ScoreInput.metal` in `packages/scoring/src/score.ts`.
  - `listing.chip.metal` in results.
  - The web custom-weight scoring in `apps/web/src/lib/view-state.ts`.
  - Labels in `FindMac.tsx`, `methodology.astro`, `sources.astro`, `report/markdown.ts`, and `report/csv.ts`.
- `profiles/*.yaml` name the GPU share `gpuAndBandwidthSplit.metal`. A key rename is a destructive schema change, so the key stays.
- The 2026-11-14 and 2026-11-29 results stay as published. They hold no OpenCL figure.

## Laptops Direct (kept for row 4)

- `robots.txt` allows product pages, and two product sitemaps list about 1,250 laptop and PC URLs.
- Each product page carries JSON-LD `Product` and `Offer` data: price in GBP, `itemCondition`, and `availability`.
- A spec table names the processor number, RAM, SSD, graphics card, OS, condition, and warranty.
- The consumer and commercial terms hold no ban on automated reads.
