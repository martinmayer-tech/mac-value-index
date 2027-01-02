// What a refurbished listing saves against the same configuration new
// (ADR-0023). Each reference is an observed or seller-stated price.

import type {RankingRow} from './ranking-data.js';

export type SavingSource = 'new-listing' | 'stated-original';

export interface Saving {
  readonly referenceGbp: number;
  readonly source: SavingSource;
  /** Negative when the listing costs more than new. */
  readonly savingGbp: number;
  readonly savingPercent: number;
}

/** Cheapest new ranked listing per configuration. */
export type NewPriceIndex = ReadonlyMap<string, number>;

type Keyed = Pick<RankingRow, 'model' | 'chipLabel' | 'ramGb' | 'ssdGb'>;

function configurationKey(row: Keyed): string {
  return [row.model, row.chipLabel, row.ramGb, row.ssdGb].join('|');
}

export function newPriceIndex(rows: readonly RankingRow[]): NewPriceIndex {
  const index = new Map<string, number>();
  for (const row of rows) {
    if (row.condition !== 'new') continue;
    const key = configurationKey(row);
    index.set(key, Math.min(index.get(key) ?? Infinity, row.priceGbp));
  }
  return index;
}

/**
 * The saving against the same-snapshot new twin, else against the seller's
 * stated original price. Null for a new listing or with no reference.
 */
export function savingFor(
  row: RankingRow,
  index: NewPriceIndex,
): Saving | null {
  if (row.condition === 'new') return null;
  const twin = index.get(configurationKey(row));
  const [referenceGbp, source]: [number | null, SavingSource] =
    twin === undefined
      ? [row.rrpGbp, 'stated-original']
      : [twin, 'new-listing'];
  if (referenceGbp === null || referenceGbp <= 0) return null;
  const savingGbp = referenceGbp - row.priceGbp;
  return {
    referenceGbp,
    source,
    savingGbp,
    savingPercent: (savingGbp / referenceGbp) * 100,
  };
}
