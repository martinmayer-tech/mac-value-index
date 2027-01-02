---
title: "Feature Brief - offer comparison"
summary: "Each listing page lists every ranked offer for its configuration, cheapest first."
status: "approved"
version: "0.1.0"
---
# Feature Brief - offer comparison

**Feature ID:** 0000022-offer-comparison

## Business Goal

Comparison sites list every offer for a product. A listing page here shows one.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Offer grouping | As a buyer, I see every offer for the configuration I am viewing | must-have | 1 |
| Offer table | As a buyer, I compare price, seller, condition, and warranty, and open another offer | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| web | component-pack | existing | Offer grouping and the listing page table |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| `results/` | backend | web reads |

## Stack

No change.

## Scope Boundaries

### In Scope
- `offers.ts` and the listing page table.

### Out of Scope
- Delivery costs. The sources do not state them.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Client script | None on listing pages | Built HTML holds no script |
| Accessibility | axe passes | e2e axe |

## Scenario Paths

**Happy path:**

> The buyer opens an Apple refurbished offer and sees a cheaper Hoxton Macs offer above it.

**First-run path:**

> A configuration with one offer shows no table.

**Error / sad path:**

> 2 offers share a price. They sort by seller, then id, so the order never changes between builds.

**Cross-session continuity:**

> Each snapshot rebuilds the groups.

## Acceptance Criteria

- [ ] Offers group by configuration and sort by price, seller, then id.
- [ ] The listing page shows the table with the current offer marked and links to the others.
