# Discovery - 0000019-saving-vs-new

## Findings

- Back Market, Music Magpie, and Apple's own refurbished store show each refurbished price against the new price.
- In the 2027-01-02 snapshot, 16 of 138 ranked refurbished listings share model, chip, RAM, and SSD with a new Apple UK listing.
- Apple's refurbished store states an original price (`rrpGbp`) for 12 listings. Where a new twin exists too, the 2 prices match in all 5 cases.
- Together the 2 references cover 20 of 138 ranked refurbished listings. No ranked refurbished listing costs more than its new twin today.

## Decisions

- The reference is the cheapest new listing of the same configuration in the same snapshot. Otherwise it is Apple's stated original price.
- The label names which reference it uses. A refurbished listing above its reference shows how much more it costs.
- The saving shows in the find details row, the compare panel, and the listing page.
