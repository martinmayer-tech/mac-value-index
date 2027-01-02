---
title: "ADR 0020: Publish price drops as Atom and JSON"
summary: "The build writes an Atom feed and a JSON file of price drops and new top 10 picks per profile."
status: "accepted"
component: "web"
version: "0.1.0"
---
# ADR-0020 - Publish price drops as Atom and JSON

**Feature:** 0000017-price-drop-feed
**Component:** web
**Decided by:** agent
**File:** `docs/adr/0020-publish-price-drops-as-atom-and-json.md`
**Date:** 2027-01-02T14:46:37Z

## Context

- Commercial trackers alert readers to price drops by email or push. Both need accounts and a server.
- The north star keeps the site static and bans new paid services.

## Decision

- The build writes `/feed.xml` (Atom 1.0) and `/price-drops.json` from the latest 2 snapshots.
- A drop is a ranked listing whose price fell. Drops come largest first.
- A pick is a listing in a profile's top 10 now that was not in it before. Picks come per profile in rank order.
- Entry ids join the kind, the profile for a pick, the listing id, and the snapshot date. A feed reader shows each entry once.
- Each entry links to its listing page (ADR-0019).
- The JSON file carries `version: 1`. The version changes only when a field changes meaning or goes away.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|--------------|
| Email alerts | Familiar to readers | Needs a server, accounts, and a mail service | Breaks the static site and the no-paid-service limit |
| RSS 2.0 | Wide support | Looser date and id rules | Atom has required ids and a clear spec. Readers accept both |
| Include price rises | Full picture | Noise for a buyer | Buyers act on falls |

## Consequences

- Readers subscribe with any feed reader. No account exists.
- The first snapshot's feed has no entries.
