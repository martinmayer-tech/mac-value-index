# Changelog (0000016-configuration-pages, 02 JAN 2027)

**Feature:** Listing pages
**Version:** 0.10.0
**PR:** [#25](https://github.com/martinmayer-tech/mac-value-index/pull/25)

## What changed

- Each ranked listing has a static page at `/listing/{id}/`.
- The page shows the price, the change, a price chart, a price table, scores per profile, benchmarks, and the seller link.
- The chart renders as SVG at build time. Its x axis follows the calendar, and the line breaks at snapshots without the listing.
- The find details row, each compare column, and each top 10 entry link to the page.

## Why

Commercial trackers give each product a page that a reader can bookmark and share (ADR-0016, ADR-0019).

## Deviations

- The compare header links each take a 24 px line, so axe passes its target-size rule.

## Validation results

- `pnpm ci:local` passed: 350 unit tests, 54 end-to-end tests, Lighthouse, and the audit.
- A listing page scores 1.0 in every Lighthouse category.

## Skipped phases

None.
