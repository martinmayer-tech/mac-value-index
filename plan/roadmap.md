---
title: "Roadmap"
north-star: "plan/north-star.md"
---
# Roadmap

> The agent writes this file from `plan/north-star.md` and keeps it current. The human may read it, reorder rows, or drop rows at any time. The agent reads it again before each feature pick.

## Features

Status takes `planned`, `active`, `shipped`, or `dropped`. The agent picks the first `planned` row in order.

| Order | Feature id | Title | Outcome towards the north star | Status | PR |
|-------|-----------|-------|-------------------------------|--------|----|
| 1 | 0000001-device-model-contract | Platform-neutral device model | Every listing uses one schema with class, OS, CPU, GPU, and form factor. Mac scores stay byte-identical. | shipped | [#16](https://github.com/martinmayer-tech/mac-value-index/pull/16) |
| 2 | 0000002-cross-platform-benchmarks | Cross-platform benchmark data | A CPU and GPU benchmark table covers Mac and PC parts from one Geekbench 6 family, with an ADR for the GPU API. | shipped | [#17](https://github.com/martinmayer-tech/mac-value-index/pull/17) |
| 3 | 0000010-opencl-gpu-metric | One GPU API for every class | Mac chips carry Geekbench 6 OpenCL scores, and the GPU metric uses OpenCL for every class. An ADR records the Mac score change. | shipped | [#18](https://github.com/martinmayer-tech/mac-value-index/pull/18) |
| 4 | 0000011-pc-listing-model | PC listings in the device model | A listing can name a PC CPU and GPU from the parts table. Scoring ranks it beside Macs. The site build refuses PC rows until row 5. | shipped | [#19](https://github.com/martinmayer-tech/mac-value-index/pull/19) |
| 5 | 0000004-site-class-filter | Device class and OS filter | The site filters rankings by device class and OS, and shows a class only once it has 20 scored listings. | shipped | [#20](https://github.com/martinmayer-tech/mac-value-index/pull/20) |
| 6 | 0000013-fresh-data | Fresh data and data age | The weekly run publishes its snapshot even when Actions cannot open a pull request. Every page shows the age of its data, and a real snapshot from 2027 ships. | shipped | [#22](https://github.com/martinmayer-tech/mac-value-index/pull/22) |
| 7 | 0000014-price-history | Price history | Each configuration carries its price in every snapshot, the lowest price seen, and the change since the last snapshot. The find table and report show them. | shipped | [#23](https://github.com/martinmayer-tech/mac-value-index/pull/23) |
| 8 | 0000015-compare-listings | Compare listings | The find island compares up to four listings side by side, and the URL keeps the set. | shipped | [#24](https://github.com/martinmayer-tech/mac-value-index/pull/24) |
| 9 | 0000016-configuration-pages | Configuration pages | A static page per configuration shows its price history, benchmarks, scores, and sources. | shipped | [#25](https://github.com/martinmayer-tech/mac-value-index/pull/25) |
| 10 | 0000017-price-drop-feed | Price-drop feed | A static Atom feed and JSON file list price drops and new best-value picks per profile. | shipped | [#26](https://github.com/martinmayer-tech/mac-value-index/pull/26) |
| 11 | 0000008-profiles-and-methodology | New profiles and methodology page | A homelab profile ships. The methodology page explains cross-platform comparison, and no copy claims the index covers Macs alone. | shipped | [#27](https://github.com/martinmayer-tech/mac-value-index/pull/27) |
| 12 | 0000019-saving-vs-new | Saving against new | Each refurbished listing shows its saving against the same configuration new from Apple UK, where one exists. | shipped | [#28](https://github.com/martinmayer-tech/mac-value-index/pull/28) |
| 13 | 0000020-watchlist | Watchlist | The find island keeps a watchlist in local storage, with a filter and the watched price drops. | shipped | [#29](https://github.com/martinmayer-tech/mac-value-index/pull/29) |
| 14 | 0000021-market-trend | Market trend | A build-time chart shows a like-for-like price index per form factor across snapshots (ADR-0026). | shipped | [#30](https://github.com/martinmayer-tech/mac-value-index/pull/30) |
| 15 | 0000022-offer-comparison | Offer comparison | Each listing page lists every ranked offer for the same configuration, cheapest first, with seller, condition, warranty, and price. | shipped | [#31](https://github.com/martinmayer-tech/mac-value-index/pull/31) |
| 16 | 0000003-pc-laptop-first-source | PC laptops from a first source | One vetted UK source feeds Windows and Linux laptops end to end into scored results. | planned | - |
| 17 | 0000018-discrete-gpu-llm-profile | Discrete-GPU LLM profile | PC GPUs carry vendor VRAM figures, and a local-LLM profile counts VRAM as model headroom. | planned | - |
| 18 | 0000005-pc-laptop-second-source | Second PC laptop source | A second vetted UK source covers laptops, so the class meets the two-source bar. | planned | - |
| 19 | 0000006-desktop-mini-pc-class | Desktop and mini PCs | Two vetted UK sources feed desktop and mini PC listings into the index. | planned | - |
| 20 | 0000007-server-class | Servers with server metrics | Server listings carry cores, threads, ECC, memory channels, and maximum RAM, from two vetted UK sources. | planned | - |

## Change log

One line per change to the table after the first commit: `{ISO-8601 time}: {change} ({reason})`.

- 2026-12-25T20:19:32Z: roadmap written from the north star.
- 2026-12-25T20:20:05Z: 0000001-device-model-contract set to active (first planned row).
- 2026-12-26T14:43:00Z: 0000001-device-model-contract set to shipped (PR 16 squashed into main).
- 2026-12-26T14:44:26Z: 0000002-cross-platform-benchmarks set to active (first planned row).
- 2026-12-26T15:16:50Z: 0000002-cross-platform-benchmarks set to shipped (PR 17 squashed into main).
- 2026-12-26T15:17:53Z: 0000003-pc-laptop-first-source set to active (first planned row).
- 2026-12-26T15:22:30Z: 0000003-pc-laptop-first-source set back to planned, and 0000010-opencl-gpu-metric added before it (the PC run needs one GPU API for Macs and PCs first, ADR-0009).
- 2026-12-26T15:22:53Z: 0000010-opencl-gpu-metric set to active (first planned row).
- 2026-12-26T15:59:06Z: 0000010-opencl-gpu-metric set to shipped (PR 18 squashed into main).
- 2026-12-26T16:00:30Z: 0000011-pc-listing-model added before 0000003-pc-laptop-first-source (the source needs a listing model and a scoring rule for PCs first, ADR-0011).
- 2026-12-26T16:00:45Z: 0000011-pc-listing-model set to active (first planned row).
- 2026-12-26T16:05:00Z: 0000004-site-class-filter moved before 0000003-pc-laptop-first-source, so the site can show or hide PC rows before a real snapshot holds them (ADR-0011).
- 2026-12-26T16:42:58Z: 0000011-pc-listing-model set to shipped (PR 19 squashed into main).
- 2026-12-26T16:44:20Z: 0000004-site-class-filter set to active (first planned row).
- 2026-12-26T17:18:12Z: 0000004-site-class-filter set to shipped (PR 20 squashed into main).
- 2026-12-26T17:21:01Z: 0000003-pc-laptop-first-source set to active (first planned row).
- 2027-01-02T07:09:28Z: 0000003-pc-laptop-first-source parked. Rows 0000013 to 0000017 added, and PC source rows moved after 0000008 (ADR-0016).
- 2027-01-02T07:10:05Z: 0000013-fresh-data set to active (first planned row).
- 2027-01-02T07:56:38Z: 0000013-fresh-data set to shipped (PR 22 squashed into main).
- 2027-01-02T07:58:43Z: 0000014-price-history set to active (first planned row).
- 2027-01-02T13:30:21Z: 0000014-price-history set to shipped (PR 23 squashed into main).
- 2027-01-02T13:31:09Z: 0000015-compare-listings set to active (first planned row).
- 2027-01-02T14:07:07Z: 0000015-compare-listings set to shipped (PR 24 squashed into main).
- 2027-01-02T14:08:07Z: 0000016-configuration-pages set to active (first planned row).
- 2027-01-02T14:39:39Z: 0000016-configuration-pages set to shipped (PR 25 squashed into main).
- 2027-01-02T14:40:38Z: 0000017-price-drop-feed set to active (first planned row).
- 2027-01-02T15:26:18Z: 0000017-price-drop-feed set to shipped (PR 26 squashed into main).
- 2027-01-02T15:28:04Z: 0000008-profiles-and-methodology set to active (first planned row).
- 2027-01-02T15:28:12Z: 0000008 narrowed to the homelab profile and methodology. 0000018-discrete-gpu-llm-profile added after 0000003, since it needs VRAM data and PC listings (ADR-0021).
- 2027-01-02T15:49:40Z: 0000008-profiles-and-methodology set to shipped (PR 27 squashed into main).
- 2027-01-02T15:51:17Z: 0000019-saving-vs-new, 0000020-watchlist, and 0000021-market-trend added before the PC source rows (ADR-0022).
- 2027-01-02T15:52:25Z: 0000019-saving-vs-new set to active (first planned row).
- 2027-01-02T16:36:04Z: 0000019-saving-vs-new set to shipped (PR 28 squashed into main).
- 2027-01-02T16:37:03Z: 0000020-watchlist set to active (first planned row).
- 2027-01-02T17:13:19Z: 0000020-watchlist set to shipped (PR 29 squashed into main).
- 2027-01-02T17:14:20Z: 0000021-market-trend set to active (first planned row).
- 2027-01-02T17:36:09Z: 0000021-market-trend set to shipped (PR 30 squashed into main).
- 2027-01-02T17:37:36Z: row 14 text updated to the shipped like-for-like index (ADR-0026). 0000022-offer-comparison added before the PC source rows (ADR-0027).
- 2027-01-02T17:37:43Z: 0000022-offer-comparison set to active (first planned row).
- 2027-01-02T17:57:03Z: 0000022-offer-comparison set to shipped (PR 31 squashed into main).
