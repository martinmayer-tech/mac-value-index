# Discovery - 0000016-configuration-pages

## Findings

- Every ranked listing has a stable id, its price in each snapshot, benchmarks, and scores under 3 profiles.
- The site links each listing only to its seller. No page on the site describes one listing.
- PriceSpy, Keepa, and PCPartPicker each give every product a page with its price chart and specifications. Search engines index those pages.
- The home page chart renders SVG at build time with site colour tokens. The site allows no client JavaScript outside the find island.
- The latest snapshot ranks 240 listings, so the build gains 240 pages.

## Decisions

- One page per listing ranked in the latest snapshot, at `/listing/{id}/`. "Configuration" in the roadmap means one offer, as in ADR-0017.
- The price chart is one series, so it has no legend. A 2 px line, 8 px markers, and an SVG title per point give a tooltip without script. The price table beside it is the table view.
- A listing that leaves the snapshot loses its page. The 404 page links to the find page.
