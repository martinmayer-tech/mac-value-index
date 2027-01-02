---
title: "ADR 0016: Park PC sources and aim for commercial parity"
summary: "PC source rows wait for a source route. The roadmap adds price history, compare, and alert features next."
status: "accepted"
component: "product"
version: "0.1.0"
---
# ADR-0016 - Park PC sources and aim for commercial parity

**Feature:** roadmap
**Component:** product
**Decided by:** human (direction), agent (row order)
**File:** `docs/adr/0016-park-pc-sources-and-aim-for-commercial-parity.md`
**Date:** 2027-01-02T07:09:28Z

## Context

- Laptops Direct answers automated reads with a JavaScript bot check.
- The eBay API licence bars mixing eBay listings with other sources, keeping them after they end, and showing data over 6 hours old.
- No other allowed host gives PC laptop listings within the north star Limits.
- On 2027-01-02 the human asked the loop to aim for a feature set as strong as commercial tools.
- Every weekly research run since 2026-11-30 collected data, then failed to open its pull request. GitHub refuses pull requests from Actions in this repository, so the site still shows the 2026-12-06 snapshot.

## Decision

- Rows 0000003, 0000005, 0000006, and 0000007 move to the end of the roadmap. They wait for a source route from the human, such as an affiliate product feed.
- New rows come first, in this order:
  1. Fresh data: the weekly run publishes even when Actions cannot open a pull request, and the site shows the age of its data.
  2. Price history per configuration, with the lowest price seen and the change since the last snapshot.
  3. Side-by-side compare of listings in the find island.
  4. A static page per configuration with its price history, benchmarks, and sources.
  5. A static feed of price drops and new best-value picks.
- The north star gains a commercial-parity goal. Its Limits stay.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Wait for a PC source | Keeps the original order | The loop stops with no date to restart | The human asked the loop to go on |
| Build on eBay anyway | Many listings | Breaks the licence | Breaks the Limits |
| Drop PC rows | Shorter roadmap | Loses work the human may restart | A source route may appear |

## Consequences

**Positive:**
- The loop keeps shipping value to readers.

**Negative:**
- The site stays Mac-only until a PC source exists.

## Related ADRs

- 0011 - related-to
