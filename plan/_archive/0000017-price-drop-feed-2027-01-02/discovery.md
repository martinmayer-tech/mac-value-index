# Discovery - 0000017-price-drop-feed

## Findings

- Keepa, CamelCamelCamel, and PriceSpy alert readers to price drops by email or push. Each needs an account and a server.
- The site is static. An Atom feed gives feed readers the same alert with no server or account.
- The price history (ADR-0017) already gives each ranked listing its change since the previous snapshot.
- Each profile's ranking lists ids by rank, so a new top 10 entry is one set difference against the previous snapshot.
- Astro endpoints already build `robots.txt` at build time.

## Decisions

- `/feed.xml` is an Atom 1.0 feed. Each drop and each new top 10 pick is one entry that links to its listing page (ADR-0019).
- `/price-drops.json` carries the same entries for scripts.
- Entry ids join the kind, profile, listing id, and snapshot date, so a feed reader shows each entry once.
- The first snapshot has nothing to compare, so the feed carries no entries then.
