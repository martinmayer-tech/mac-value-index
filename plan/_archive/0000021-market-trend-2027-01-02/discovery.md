# Discovery - 0000021-market-trend

## Findings

- PriceSpy and Keepa chart price history per product. CamelCamelCamel adds a category view. None of them corrects for a changing mix.
- The site holds 5 snapshots, from 2026-11-14 to 2027-01-02.
- The median asking price of ranked laptops fell from £3,299 to £2,419. Added sources and cheaper models drove that fall, not price cuts.
- The same listings, matched by stable id (ADR-0017), moved less than 0.5% over the period.
- A raw median chart would tell readers that prices fell by 27%. That breaks the north star's truth bar.

## Decisions

- The chart plots a like-for-like index per form factor, at 100 on the first snapshot.
- Each step multiplies the index by the geometric mean of price ratios for listings ranked in both snapshots.
- A table under the chart gives each snapshot's figures:
  - listings
  - median asking price
  - matched listings
  - drops
  - rises
  - index
- The page states that the median follows the mix, and the index does not.
- The set is the default profile's ranked listings.
- The page sits at `/market/`, with a nav link.
