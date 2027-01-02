---
title: "ADR 0019: One static page per ranked listing"
summary: "The site builds a page per listing ranked in the latest snapshot, with a build-time SVG price chart."
status: "accepted"
component: "web"
version: "0.1.0"
---
# ADR-0019 - One static page per ranked listing

**Feature:** 0000016-configuration-pages
**Component:** web
**Decided by:** agent
**File:** `docs/adr/0019-one-static-page-per-ranked-listing.md`
**Date:** 2027-01-02T14:21:04Z

## Context

- Commercial trackers give each product a page with its price chart. Readers bookmark and share those pages.
- The stable listing id (ADR-0017) names one offer across snapshots.
- The site allows no client JavaScript outside the find island.

## Decision

- The build writes `/listing/{id}/` for each listing ranked in the latest snapshot.
- A build-time SVG draws the price series. The x axis follows the calendar, and the line breaks at snapshots without the listing.
- Each point carries an SVG title as its tooltip. A price table sits beside the chart as its table view.
- A listing that leaves the snapshot loses its page. The 404 page links to the find page.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|--------------|
| One page per configuration across sellers | Stable while offers change | Merges offers that differ in condition and warranty | The site ranks offers, not configurations |
| Keep pages for delisted offers | Old links keep working | Pages grow with every snapshot, and stale prices mislead | Stale offers cannot be bought |
| Observable Plot for the chart | Shared with the home chart | Adds JSDOM work per page for one line | A 60-line renderer covers one series |

## Consequences

- The real build grows by 240 pages and still takes under 4 s.
- A bookmarked listing page can return 404 after a weekly collection.
