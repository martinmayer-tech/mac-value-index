# Discovery - 0000011-pc-listing-model

## Findings

- `listingSchema.chipId` is a required slug. Scoring looks it up in `data/chips.json` through `chipFor`, and throws on an unknown id.
- Each result listing copies a Mac chip block, `listingChipSchema`, with family, generation, core counts, and GPU cores. A PC has none of these as one figure.
- `configurationName` and `chipLabel` in `apps/backend/src/scoring/text.ts` build names from chip family and core counts.
- `compareNewWithRefurbished` groups by `chipId`. `newVersusRefurbishedSchema` requires `chipId`.
- Every profile weights memory bandwidth. No vetted source states the bandwidth of a PC laptop, because it depends on the RAM fitted. Notebookcheck lists the RAM types a CPU supports, not a figure.
- The site reads `listing.chip` in `ranking-data.ts`, `snapshots.ts`, and `index.astro`. A listing without a chip would crash the build.
- `view-state.ts` drops a row with no bandwidth from custom scoring.
- No committed snapshot holds a PC listing. The research workflow writes the first one after row 5 merges.
