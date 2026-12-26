# Discovery - 0000004-site-class-filter

## Findings

- `loadSnapshots` and the content schema refuse any listing without a chip (0000011, ADR-0013). They must stop refusing once the site can show PC rows.
- Pages read `listing.chip` in these places:
  - `index.astro`: the winner card, the top 10, and the excluded list.
  - `snapshots.ts`: `listingName`.
  - `ranking-data.ts`: the island rows.
- Each read needs a neutral hardware view.
- The find island filters by condition, seller, form factor, chip family, memory, storage, price, model class, scores, and year. It has no device class or OS filter.
- `view-state.ts` drops a row with no bandwidth from custom scoring. A PC has no bandwidth by design (ADR-0012), so a PC row would vanish under custom weights.
- The north star asks for 20 scored listings in a class before the site shows it. Macs are not a new class. Every committed snapshot holds Macs only.
- `report.md` and `ranking.csv` are backend files. The reports page renders `report.md` as written.
