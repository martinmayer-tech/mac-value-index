# Discovery - 0000003-pc-laptop-first-source

## Findings

- Laptops Direct `robots.txt` allows product pages and category pages. It disallows `?page=` and search URLs, so a category page gives its first 24 products only.
- Product pages carry JSON-LD `Product` and `Offer` data with price, condition, and availability. A spec table (`#gvwSpec`) names the processor, RAM, SSD, graphics, OS, condition, and warranty.
- The product sitemaps list 4,966 URLs. Most are discontinued and carry no `Offer`. The 284 laptop category pages link 86 distinct current products.
- On 2026-12-26 the agent read about 400 product pages and 284 category pages, one request per second. After that, Laptops Direct answered every product page with a 3 KB JavaScript bot check that sets a cookie and reloads. The north star bars any read that bypasses a bot check, so the agent stopped all requests to the site.
- Of the pages read before the bot check, 15 were in-stock laptops. Their CPUs and GPUs are mostly absent from `data/pc-parts.json`. Integrated GPUs often appear under generic names such as "Intel Graphics" and "AMD Radeon Graphics".

## Other allowed hosts

| Host | Finding |
|------|---------|
| `uk.webuy.com` (CeX) | The site renders listings in the browser from an API on another host, which this environment does not allow |
| `www.ebay.co.uk` | Listings need the eBay Browse API, which needs developer credentials from the human |
| `www.amazon.co.uk` | The conditions of use ban robots and data mining. The Product Advertising API needs an associate account |
| `www.backmarket.co.uk`, `www.musicmagpie.co.uk` | HTTP 403 and a Cloudflare challenge, as `docs/source-proposal.md` records |

## Outcome

No allowed host gives PC laptop listings within the north star Limits. The row stops for a human decision.

## eBay API licence (read 2026-12-29 from the human's PDF)

The licence blocks the index as designed:

| Clause | Rule | Conflict |
|--------|------|----------|
| 8.1.2(2) | eBay content in a public display may not mix with non-eBay content, and must sit apart from third-party listings | The index ranks every source on one scale |
| 8.1.2(1) | Delete eBay content once it is no longer public on eBay | Dated snapshots, reports, and CSV files stay published for good |
| 8.1.3 | Displayed listings may be no more than 6 hours older than eBay | The site rebuilds weekly |
| 3.1.2, 9.7 | Keep copies only while needed. No storing beyond allowed purposes | Snapshots live in git |
| 9.5 | No use of eBay content, alone or with third-party data, to suggest or model prices | Value scores per pound sit close to this |

Each conflict needs eBay's express prior written permission.
