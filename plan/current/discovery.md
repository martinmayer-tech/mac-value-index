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
