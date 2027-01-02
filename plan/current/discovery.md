# Discovery - 0000020-watchlist

## Findings

- PriceSpy, Keepa, and CamelCamelCamel keep a watchlist per account. Each needs a server.
- The find island is the only client script. It already keeps state in the URL.
- Local storage keeps a list in one browser with no account and no server.
- A watchlist differs per reader, so it must not enter a shared URL.

## Decisions

- The island stores watched listing ids under `mvi-watchlist-v1` in local storage, at most 50.
- Each row gets a **Watch** toggle. A "Watched only" checkbox filters the table, outside the URL.
- A status line counts watched listings that are still listed, and how many of them dropped in price.
- Ids no longer ranked drop from the count. The store keeps them, so a listing that returns shows as watched again.
- If storage fails, as in some private modes, the island keeps the list for the visit and says so.
