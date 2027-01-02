# Discovery - 0000015-compare-listings

## Findings

- The find island holds every ranked listing with its benchmarks, scores per profile, price history, and source.
- A reader can expand one row at a time, but no view sets listings side by side.
- PCPartPicker, PriceSpy, and Apple's own store each compare products in columns, one row per attribute.
- The view state already round-trips through the URL, so a comparison can be shared.

## Decisions

- The island compares up to 4 listings. Four columns fit a laptop screen, and commercial tools use the same limit.
- The URL key `cmp` holds the listing ids. Unknown ids drop, and the decoder keeps the first 4.
- A pure library builds the comparison rows. It marks the best value in each numeric row in text as well as weight.
- Scores follow the current weighting, as the table does.
