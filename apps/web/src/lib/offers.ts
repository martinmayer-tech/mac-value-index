// Every ranked offer for one configuration, for the listing page (ADR-0027).

import type {RankingRow} from './ranking-data.js';

type Keyed = Pick<RankingRow, 'model' | 'chipLabel' | 'ramGb' | 'ssdGb'>;

/** Model, chip, RAM, and SSD name a configuration. */
export function configurationKey(row: Keyed): string {
  return [row.model, row.chipLabel, row.ramGb, row.ssdGb].join('|');
}

export type OfferIndex = ReadonlyMap<string, readonly RankingRow[]>;

/** Offers per configuration, by price, then seller, then id. */
export function offerIndex(rows: readonly RankingRow[]): OfferIndex {
  const groups = new Map<string, RankingRow[]>();
  for (const row of rows) {
    const key = configurationKey(row);
    const group = groups.get(key) ?? [];
    group.push(row);
    groups.set(key, group);
  }
  for (const group of groups.values()) {
    group.sort(
      (a, b) =>
        a.priceGbp - b.priceGbp ||
        a.seller.localeCompare(b.seller, 'en-GB') ||
        a.id.localeCompare(b.id),
    );
  }
  return groups;
}

/** The row's configuration group, or [] when the row is its only offer. */
export function offersFor(
  row: RankingRow,
  index: OfferIndex,
): readonly RankingRow[] {
  const group = index.get(configurationKey(row)) ?? [];
  return group.length > 1 ? group : [];
}
