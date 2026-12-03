# Initiative: Find a Mac

Status: built, awaiting review (2026-12-03).

## Goal

Let a reader search and filter the ranked listings to find the best
configuration and price for their own needs, rather than only reading the
published ranking.

## Scope

1. **Free-text search.** Every word must match the model, chip, memory,
   storage, form factor, condition, seller, grade or release year (for
   example `mac mini 32gb refurbished`).
2. **Needs-based filters.** On top of the existing condition, form factor,
   chip, memory, storage and price filters:
   - the largest local LLM class the Mac must run;
   - minimum Geekbench 6 multi-core and Metal scores;
   - seller;
   - earliest release year.
3. **Findability.**
   - A dedicated page, `/find/`, linked from the navigation.
   - A quick search on the home page (budget, memory, storage, type,
     condition) that is a plain form and works without JavaScript.
   - A "best match" summary above the table.
4. **Own weighting.** "Rank by: My own weighting" shows five sliders, one
   per scoring metric, starting from the current profile's weights.

Every choice is kept in the URL, so a search can be bookmarked or shared.

## Decisions

| Decision                                                                    | Why                                                                                                                                 |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Scoring functions moved to a shared package, `packages/scoring`             | Custom ranks use the same code as the backend, so they cannot drift. The backend imports it too.                                    |
| Published profiles are never re-scored in the browser                       | Under a published profile the page shows the backend's figures from `results.json`.                                                 |
| Custom ranks are labelled "calculated in your browser"                      | Readers can tell a published ranking from their own.                                                                                |
| Custom ranking uses the default profile's eligible listings and LLM classes | Memory headroom and usable storage depend on the profile's reserve settings; the default is the one the methodology page documents. |
| The island moved from the home page to `/find/`                             | The home page stays light (the island's data is about 470 KB) and fast.                                                             |
| Ranks stay global when filtered                                             | A filtered row keeps its rank among all ranked listings, as before.                                                                 |
| Tables page at 50 rows once JavaScript runs, with "Show all"                | Keeps the page responsive; without JavaScript every row is shown.                                                                   |

## Deviations from the frontend specification

- The ranking island is on `/find/`, not the home page.
- The frontend imports scoring code (`@mvi/scoring`) for the own-weighting
  feature only. No scoring logic is written in `apps/web`; the boundary
  test still enforces that.

Both are also listed in the README.

## Acceptance criteria

- [x] Choosing "My own weighting" without moving a slider reproduces each
      published ranking exactly (unit test over every profile; end-to-end
      test for the default).
- [x] Search, every filter and the custom weights survive a reload through
      the URL.
- [x] Filtering keeps the backend's rank numbers.
- [x] The home quick search lands on `/find/` with the filters applied,
      with and without JavaScript.
- [x] Without JavaScript, `/find/` shows the full default ranking as a
      plain table.
- [x] No axe (WCAG 2.2 AA) violations on `/find/`, light and dark,
      including with the sliders shown.
- [x] No horizontal scroll on a phone.
- [x] Lighthouse covers `/find/` with the same thresholds as other pages.
- [x] No network request beyond the site's own origin.

## Not in scope

- Saving searches beyond the URL.
- Price alerts or history per listing.
- Custom LLM class thresholds or storage reserves.
