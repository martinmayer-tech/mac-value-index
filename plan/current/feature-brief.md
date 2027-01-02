---
title: "Feature Brief - price-drop-feed"
summary: "A static Atom feed and JSON file list price drops and new top 10 picks per profile."
status: "approved"
version: "0.1.0"
---
# Feature Brief - price-drop-feed

**Feature ID:** 0000017-price-drop-feed

## Business Goal

Commercial trackers alert readers when a price falls. The site gives no alert.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Feed entries | As a reader, I get each price drop and each new top 10 pick as one entry | must-have | 1 |
| Atom feed | As a reader, I subscribe in a feed reader | must-have | 1 |
| JSON file | As a script author, I read the same entries as JSON | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| web | component-pack | existing | Feed entries, Atom, and JSON |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| `results/` | backend | web reads only |

## Stack

No change.

## Scope Boundaries

### In Scope
- `price-feed.ts`, `feed.xml.ts`, `price-drops.json.ts`, and a feed link in the page head and footer.

### Out of Scope
- Email or push alerts. Both need a server.
- Price rises.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Feed validity | Atom 1.0 parses with the required elements | Unit test with an XML parser |

## Scenario Paths

**Happy path:**

> The reader adds the feed and sees each drop since the last snapshot.

**First-run path:**

> With one snapshot, the feed holds no entries.

**Error / sad path:**

> A model name holds `&`. The feed escapes it.

**Cross-session continuity:**

> Entry ids stay the same, so a reader never shows one entry twice.

## Acceptance Criteria

- [ ] Drops come largest first, and new top 10 picks come per profile.
- [ ] The Atom feed carries the required elements and escapes text.
- [ ] The build writes the feed and the JSON file, and each page head links the feed.
