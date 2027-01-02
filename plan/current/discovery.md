# Discovery - 0000014-price-history

## Findings

- Every committed `results.json` carries each listing's `id` and `priceGbp`. The backend hashes the id from seller, model, chip, memory, storage, and condition.
- Ids persist across snapshots. 370 of 395 listings in 2027-01-02 appear in 2026-12-28, and 8 of those changed price.
- The web build already loads and validates every snapshot in `results/index.json`.
- The backend `diff` stage lists price changes in the research pull request body. Readers never see it.
- The e2e fixture holds 2 snapshots. 12 listings drop in price and 12 are new in the later one. Of the 42 ranked listings, 10 drop and 9 are new.

## Decisions

- The web build derives price history from the committed snapshots. The contract does not change, and the backend keeps ownership of `results/`.
- "Price history" means the price of one listing id in each snapshot. Keepa and PriceSpy track one offer the same way.
- A listing is at its lowest price when its current price is the minimum seen and an earlier snapshot showed it higher.
- The downloadable report keeps its current content. Its price changes live in the research pull request today.
