---
title: "ADR 0022: Add saving, watchlist, and market trend rows"
summary: "Three commercial-parity rows run before the parked PC source rows."
status: "accepted"
component: "web"
version: "0.1.0"
---
# ADR-0022 - Add saving, watchlist, and market trend rows

**Feature:** roadmap
**Component:** web
**Decided by:** human (direction), agent (rows and order)
**File:** `docs/adr/0022-add-watchlist-saving-and-market-trend-rows.md`
**Date:** 2027-01-02T15:51:17Z

## Context

- The human asked for a feature set as strong as commercial tools (ADR-0016).
- Rows 0000013 to 0000017 and 0000008 shipped. Every remaining row needs a vetted PC source, and none is open (ADR-0016).
- Commercial trackers still offer 3 things the site lacks:
  - A saving against the new price.
  - A personal watchlist.
  - A market-wide price trend.

## Decision

- Add 3 rows before the PC source rows:
  - 0000019-saving-vs-new: each refurbished listing shows its saving against the same configuration new from Apple UK, where one exists.
  - 0000020-watchlist: the find island keeps a watchlist in the browser's local storage, with a filter and the watched drops.
  - 0000021-market-trend: a build-time chart shows the median price of ranked listings per form factor across snapshots.
- The PC rows keep their order after these.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|--------------|
| Stop and wait for a PC source | No new scope | The loop idles while the human's directive stands | The directive asks for commercial parity |
| Email price alerts | A familiar feature | Needs a server and accounts | Breaks the static site |
| Server-side watchlist | Syncs across devices | Needs accounts and a server | Breaks the static site |

## Consequences

- The watchlist lives in one browser. Clearing site data clears it.
- The saving covers only configurations that Apple UK sells new in the same snapshot.
