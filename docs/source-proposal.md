# Sources: vetting record

Status as of 2026-11-29. The specification asks for third-party sources to
be proposed and approved before they are built. This records what was
checked, what was approved and why the others were not built.

Every candidate was checked for:

- its `robots.txt` rules for a generic crawler and for AI agents;
- whether it answered an automated request at all;
- whether listings carry machine-readable data (a product feed, an API or
  schema.org JSON-LD) with chip, CPU and GPU cores, memory, storage, price
  and stock.

## Built

| Source                         | Condition         | Adapter    | How it reads listings                                                                                    | Warranty stated |
| ------------------------------ | ----------------- | ---------- | -------------------------------------------------------------------------------------------------------- | --------------- |
| Apple UK Store                 | new               | structured | Configurator data and JSON-LD on each configuration page                                                 | 1 year          |
| Apple UK Certified Refurbished | apple-refurbished | structured | Product grid and JSON-LD on the refurbished store page                                                   | 1 year          |
| Hoxton Macs                    | third-party       | structured | Shopify product feed (`/products.json`): model, chip, cores, memory, storage, grade, price and stock     | 1 year          |
| MacFinder                      | third-party       | structured | WordPress product API for stock and attributes, then JSON-LD on each in-stock product page for the price | 1 year          |

Hoxton Macs and MacFinder were approved on 2026-11-29.

Both third-party adapters skip a listing rather than guess:

- Hoxton Macs: when the CPU or GPU core count is not stated, or the text
  states more than one (for example an M5 Max laptop listed without saying
  whether it has a 32-core or 40-core GPU).
- MacFinder: when a product's title, summary and attributes disagree (one
  product's title said "M5 10-core" while its attributes said "M6, 12-core
  GPU").

## Not built

| Source         | Finding                                                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Back Market    | The site answers automated requests with HTTP 403.                                                                                         |
| musicMagpie    | Every request, including `robots.txt`, meets a Cloudflare challenge page.                                                                  |
| Amazon UK      | `robots.txt` explicitly disallows AI agents, including Claude-User and ClaudeBot.                                                          |
| eBay UK        | `robots.txt` states that automated access is prohibited except for search engines.                                                         |
| MResell        | Allowed, and prices are in JSON-LD, but memory, storage and cores are loaded by script. Would need an agent adapter and an API key secret. |
| CeX            | Allowed, but listings are built by script from a separate data host. Deferred.                                                             |
| Laptops Direct | Allowed, but listing pages carry no product data, and stock is mainly new. Deferred.                                                       |

## Benchmarks

Approved on 2026-11-29: CPU figures from EveryMac, Metal entered by hand.

- **CPU**: EveryMac publishes, for every Mac model, Geekbench 6 single-core
  and multi-core averages of user-submitted results. That is one consistent
  source for every Apple silicon chip, old and new. `pnpm backend chips`
  reads it. Where several Macs share a chip, the figure comes from a
  better-cooled desktop first (Mac Studio, Mac Pro, Mac mini), then
  MacBook Pro, iMac and MacBook Air, and the newest model among equals.
- **Memory bandwidth, cores and maximum memory**: from the same EveryMac
  pages, which quote Apple's figures.
- **Metal**: EveryMac's GPU fields are empty, and Geekbench does not allow
  automated collection. Scores are copied by hand into
  `data/metal-scores.yaml` from Geekbench's own Metal chart. Until a chip's
  score is entered, an earlier agent-collected figure is kept where one
  exists (marked as needing a human check); chips with no figure at all are
  left out of the ranking.
- **Bandwidth gaps**: EveryMac does not quote bandwidth for the base M1 and
  the M2 with an 8-core GPU, so listings with those chips are left out until
  a figure is added.

## Assumptions that affect the ranking

- "GPU and bandwidth" is half normalised Metal score, half normalised memory
  bandwidth (`gpuAndBandwidthSplit` in each profile).
- A listing is excluded, not scored at zero, when a weighted metric has no
  verified figure.
- 1 TB is counted as 1,000 GB.
- Colour, display-finish and cosmetic-grade variants of one configuration
  from the same seller are collapsed to the cheapest. The grade of that
  cheapest listing is shown.
- The external SSD for the storage sensitivity is priced from the Apple UK
  store (SanDisk Professional PRO-G40 2TB, £699.95).
