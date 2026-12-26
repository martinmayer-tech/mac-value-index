# Sources: vetting record

Status as of 2026-12-06. The specification asks for third-party sources to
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
| gpu-monkey     | Checked 2026-12-06 as a second Metal source. `robots.txt` allows it, but every benchmark page meets a Cloudflare challenge page.           |
| Amazon UK      | `robots.txt` explicitly disallows AI agents, including Claude-User and ClaudeBot.                                                          |
| eBay UK        | `robots.txt` states that automated access is prohibited except for search engines.                                                         |
| MResell        | Allowed, and prices are in JSON-LD, but memory, storage and cores are loaded by script. Would need an agent adapter and an API key secret. |
| CeX            | Allowed, but listings are built by script from a separate data host. Deferred.                                                             |
| Laptops Direct | Allowed, but listing pages carry no product data, and stock is mainly new. Deferred.                                                       |

## Benchmarks

Approved on 2026-11-29 (CPU) and 2026-12-01 (GPU): CPU figures from
EveryMac, Metal scores from Notebookcheck. `pnpm backend chips` reads both.
On 2026-12-26 the same Notebookcheck pages also gave OpenCL scores, which the
ranking uses from 0.4.0 (ADR-0010).

- **CPU**: EveryMac publishes, for every Mac model, Geekbench 6 single-core
  and multi-core averages of user-submitted results. That is one consistent
  source for every Apple silicon chip, old and new. Where several Macs share
  a chip, the figure comes from a better-cooled desktop first (Mac Studio,
  Mac Pro, Mac mini), then MacBook Pro, iMac and MacBook Air, and the
  newest model among equals.
- **Memory bandwidth, cores and maximum memory**: from the same EveryMac
  pages, which quote Apple's figures.
- **Metal (GPU)**: Notebookcheck publishes, for each Apple GPU variant, the
  Geekbench 6 "GPU Metal" results of the machines it has tested. The
  average is used, with the range recorded in the source note. Its
  robots.txt allows these pages. This is a different source family from the
  CPU figures: Notebookcheck's own test machines rather than Geekbench's
  user averages.
- **OpenCL (GPU)**: the same Notebookcheck pages carry Geekbench 6 "GPU
  OpenCL" averages. On 2026-12-26 they covered 23 chip variants, every chip
  with a Metal score plus the M3 with an 8-core GPU. The ranking uses
  OpenCL, so a hand-entered Metal score no longer fills a ranking gap.
- **Why not Geekbench itself**: its site blocks automated requests and its
  robots.txt excludes AI agents. EveryMac's GPU fields are empty.
- **Gaps**: Notebookcheck has no Geekbench 6 Metal result for 20 chip
  variants, including the M1, M2 and M3 Ultra, the M1 Max with 24 GPU cores,
  the M2 Max with 38, the M2 Pro with 16, the M3 Max with 30, the M5 Pro
  15/16, M5 Max 18/32, both M5 Ultras and the M6 10/10. Listings with those
  chips are left out rather than estimated. A score copied by hand from
  Geekbench's chart into `data/metal-scores.yaml` fills a gap and takes
  priority over Notebookcheck.
- **Gaps re-checked on 2026-12-06**: still the same 20 variants, and they
  cover 97 of the 353 listings collected that day (mostly M5 Pro, Max and
  Ultra). Notebookcheck has pages for several of them, but those pages
  carry other benchmarks, or Geekbench 7 Metal, which is not comparable
  with Geekbench 6. No second source allows automated access (see
  gpu-monkey above), so hand entry is the only way to close them.
- **Bandwidth gaps**: EveryMac does not quote bandwidth for the base M1 and
  the M2 with an 8-core GPU.

## PC benchmarks

- **Source**: Notebookcheck CPU and GPU pages, read by `pnpm backend parts`.
  The site's `robots.txt` allows them. Geekbench Browser answered HTTP 403
  behind a bot check on 2026-12-26, so the project does not use it.
- **CPU**: Geekbench 6 single-core and multi-core averages.
- **GPU**: Geekbench 6 OpenCL averages. Apple pages carry OpenCL too, so one
  API can compare every class (ADR-0007).
- **Coverage on 2026-12-26**: all 15 seeded CPUs and 12 seeded GPUs.

## Assumptions that affect the ranking

- "GPU and bandwidth" is half normalised OpenCL score, half normalised memory
  bandwidth (`gpuAndBandwidthSplit` in each profile).
- A listing is excluded, not scored at zero, when a weighted metric has no
  verified figure.
- 1 TB is counted as 1,000 GB.
- Colour, display-finish and cosmetic-grade variants of one configuration
  from the same seller are collapsed to the cheapest. The grade of that
  cheapest listing is shown.
- The external SSD for the storage sensitivity is priced from the Apple UK
  store (SanDisk Professional PRO-G40 2TB, £699.95).
