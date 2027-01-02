# Decisions Index

> This doc lists each decision record in `docs/adr/`.

## All decision records

| ADR                                                                     | Title                                                              | Status   |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------ | -------- |
| [ADR-0001](adr/0001-roadmap-split.md)                                   | Roadmap split for PCs and servers                                  | accepted |
| [ADR-0002](adr/0002-additive-device-fields.md)                          | Additive device class and OS fields with input defaults            | accepted |
| [ADR-0003](adr/0003-component-manifests-with-code.md)                   | Component manifests live with the existing code                    | accepted |
| [ADR-0004](adr/0004-pack-files-outside-repo-lint.md)                    | Pack files stay outside the repo lint and format checks            | accepted |
| [ADR-0005](adr/0005-cheerio-advisory-overrides.md)                      | Override parse5 for a cheerio advisory, hold domutils              | accepted |
| [ADR-0006](adr/0006-accept-domutils-advisories.md)                      | Accept two domutils advisories until cheerio updates               | accepted |
| [ADR-0007](adr/0007-notebookcheck-opencl-for-pc-parts.md)               | Notebookcheck Geekbench 6 scores, with OpenCL for GPUs             | accepted |
| [ADR-0008](adr/0008-pc-parts-data-ownership.md)                         | Backend owns the PC parts table, humans own the wanted list        | accepted |
| [ADR-0009](adr/0009-split-the-pc-laptop-row.md)                         | Ship the OpenCL GPU metric before the first PC source              | accepted |
| [ADR-0010](adr/0010-opencl-gpu-metric-for-macs.md)                      | Rank every class on Geekbench 6 OpenCL                             | accepted |
| [ADR-0011](adr/0011-split-the-pc-listing-model.md)                      | Ship the PC listing model before the first PC source               | accepted |
| [ADR-0012](adr/0012-gpu-only-share-without-bandwidth.md)                | Score the GPU share on the GPU alone when bandwidth does not apply | accepted |
| [ADR-0013](adr/0013-pc-hardware-in-the-listing-model.md)                | Name PC hardware by part ids in the listing model                  | accepted |
| [ADR-0014](adr/0014-component-docs-outside-src-are-p1-artifacts.md)     | Treat component docs outside src/ as P1 artifacts                  | accepted |
| [ADR-0015](adr/0015-hide-a-class-below-20-listings.md)                  | Hide a new device class below 20 ranked listings                   | accepted |
| [ADR-0016](adr/0016-park-pc-sources-and-aim-for-commercial-parity.md)   | Park PC sources and aim for commercial parity                      | accepted |
| [ADR-0017](adr/0017-derive-price-history-in-the-site-build.md)          | Derive price history in the site build                             | accepted |
| [ADR-0018](adr/0018-compare-up-to-four-listings.md)                     | Compare up to four listings                                        | accepted |
| [ADR-0019](adr/0019-one-static-page-per-ranked-listing.md)              | One static page per ranked listing                                 | accepted |
| [ADR-0020](adr/0020-publish-price-drops-as-atom-and-json.md)            | Publish price drops as Atom and JSON                               | accepted |
| [ADR-0021](adr/0021-add-a-homelab-profile-and-defer-the-gpu-profile.md) | Add a homelab profile and defer the discrete-GPU profile           | accepted |
| [ADR-0022](adr/0022-add-watchlist-saving-and-market-trend-rows.md)      | Add saving, watchlist, and market trend rows                       | accepted |
| [ADR-0023](adr/0023-show-the-saving-against-new.md)                     | Show the saving against new                                        | accepted |
| [ADR-0024](adr/0024-pack-find-island-figures.md)                        | Pack find island figures into strings                              | accepted |
| [ADR-0025](adr/0025-keep-the-watchlist-in-local-storage.md)             | Keep the watchlist in local storage                                | accepted |
| [ADR-0026](adr/0026-chart-a-like-for-like-market-index.md)              | Chart a like-for-like market index                                 | accepted |
| [ADR-0027](adr/0027-add-an-offer-comparison-row.md)                     | Add an offer comparison row                                        | accepted |

## Status key

| Status     | Meaning                 |
| ---------- | ----------------------- |
| accepted   | The decision stands     |
| superseded | A later ADR replaces it |
