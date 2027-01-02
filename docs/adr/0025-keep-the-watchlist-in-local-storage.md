---
title: "ADR 0025: Keep the watchlist in local storage"
summary: "The find island keeps watched listing ids in the browser's local storage, out of the URL."
status: "accepted"
component: "web"
version: "0.1.0"
---
# ADR-0025 - Keep the watchlist in local storage

**Feature:** 0000020-watchlist
**Component:** web
**Decided by:** agent
**File:** `docs/adr/0025-keep-the-watchlist-in-local-storage.md`
**Date:** 2027-01-02T16:42:47Z

## Context

- Commercial trackers keep a watchlist per account on a server.
- The site is static, and the find island is its only client script.
- The URL carries shareable state. A watchlist belongs to one reader.

## Decision

- The island stores up to 50 listing ids as JSON under `mvi-watchlist-v1` in local storage.
- Each row has a **Watch** toggle with `aria-pressed`. A "Watched only" checkbox narrows the table.
- Neither the list nor the filter enters the URL.
- A status line counts watched listings still ranked and their price drops. It also counts ids no longer listed.
- The store keeps ids that leave the ranking, so a returning listing shows as watched again.
- If storage throws, the list lasts for the visit, and a note says so.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|--------------|
| Watchlist in the URL | Shareable and bookmarkable | A shared link would replace the reader's own list | A watchlist is personal |
| Server accounts | Syncs across devices | Needs a server and accounts | Breaks the static site |
| Cookies | Works in old browsers | Sent with every request, with no use on a static host | Local storage fits better |

## Consequences

- The list lives in one browser. Clearing site data clears it.
- Nothing about the list leaves the browser.
