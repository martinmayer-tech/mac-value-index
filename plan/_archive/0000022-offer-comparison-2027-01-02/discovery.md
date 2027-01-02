# Discovery - 0000022-offer-comparison

## Findings

- PriceSpy and idealo list every offer for a product, cheapest first, with seller and delivery terms.
- A listing page here shows one offer. A reader cannot see a cheaper offer for the same configuration there.
- In the 2027-01-02 snapshot, 30 of 200 ranked configurations have 2 or more offers, 70 offers in all.
- `saving.ts` already keys a configuration by model, chip, RAM, and SSD (ADR-0023).

## Decisions

- Each listing page gains an "Offers for this configuration" table when the configuration has 2 or more ranked offers.
- Rows sort by price, then seller, then id.
- Columns: price, difference from this offer, seller, condition with grade, warranty, and a link to each other offer's page.
- The current offer reads "This offer" in place of a link.
- The configuration key moves to one shared export, so the saving and the offers agree.
