// Price history per listing, derived from the committed snapshots at build
// time. A listing keeps its id while its seller, model, chip, memory, storage
// and condition stay the same, so the id links its prices across snapshots.

export interface HistorySnapshot {
  readonly date: string;
  readonly listings: readonly {
    readonly id: string;
    readonly priceGbp: number;
  }[];
}

export interface PriceSeries {
  /** Snapshot dates, oldest first. */
  readonly dates: readonly string[];
  /** Per listing id, its price in each snapshot of `dates`, or null. */
  readonly series: ReadonlyMap<string, readonly (number | null)[]>;
}

/**
 * - `only`: the site has one snapshot, so there is nothing to compare.
 * - `new`: first listed in the latest snapshot.
 * - `returned`: listed earlier, missing from the previous snapshot.
 * - `down`, `up`, `same`: against the previous snapshot.
 */
export type PriceStatus = 'only' | 'new' | 'returned' | 'down' | 'up' | 'same';

export interface PriceSummary {
  readonly status: PriceStatus;
  /** Latest minus previous price. Null unless listed in both. */
  readonly changeGbp: number | null;
  readonly previousPriceGbp: number | null;
  readonly lowestPriceGbp: number;
  /** The earliest snapshot at the lowest price. */
  readonly lowestDate: string;
  /** At the lowest price seen, after an earlier snapshot showed it higher. */
  readonly isLowest: boolean;
  readonly firstSeenDate: string;
}

export function priceSeries(
  snapshots: readonly HistorySnapshot[],
): PriceSeries {
  const ordered = [...snapshots].sort((a, b) => a.date.localeCompare(b.date));
  const series = new Map<string, (number | null)[]>();
  ordered.forEach((snapshot, index) => {
    for (const listing of snapshot.listings) {
      let prices = series.get(listing.id);
      if (prices === undefined) {
        prices = ordered.map(() => null);
        series.set(listing.id, prices);
      }
      prices[index] = listing.priceGbp;
    }
  });
  return {dates: ordered.map(snapshot => snapshot.date), series};
}

/**
 * Writes a series as comma-separated prices, empty where not listed. The
 * island receives this string: Astro tags every array item, so an array
 * costs about three times as many bytes.
 */
export function encodePriceHistory(prices: readonly (number | null)[]): string {
  return prices.map(price => (price === null ? '' : String(price))).join(',');
}

export function decodePriceHistory(text: string): readonly (number | null)[] {
  return text.split(',').map(part => (part === '' ? null : Number(part)));
}

/** Summarises one listing's series. It must be listed in the latest snapshot. */
export function priceSummary(
  dates: readonly string[],
  prices: readonly (number | null)[],
): PriceSummary {
  const latestIndex = dates.length - 1;
  const latest = prices[latestIndex];
  if (latest === null || latest === undefined) {
    throw new Error('The listing is not listed in the latest snapshot.');
  }
  let lowestIndex = latestIndex;
  let firstIndex = latestIndex;
  let higherBefore = false;
  for (const [index, price] of prices.entries()) {
    if (price === null) {
      continue;
    }
    firstIndex = Math.min(firstIndex, index);
    const lowest = prices[lowestIndex] ?? latest;
    if (price < lowest || (price === lowest && index < lowestIndex)) {
      lowestIndex = index;
    }
    if (price > latest) {
      higherBefore = true;
    }
  }
  const lowestPriceGbp = prices[lowestIndex] ?? latest;
  const previous = latestIndex > 0 ? (prices[latestIndex - 1] ?? null) : null;
  const changeGbp = previous === null ? null : latest - previous;
  return {
    status: statusOf(latestIndex, firstIndex, changeGbp),
    changeGbp,
    previousPriceGbp: previous,
    lowestPriceGbp,
    lowestDate: dates[lowestIndex] ?? '',
    isLowest: higherBefore && latest === lowestPriceGbp,
    firstSeenDate: dates[firstIndex] ?? '',
  };
}

function statusOf(
  latestIndex: number,
  firstIndex: number,
  changeGbp: number | null,
): PriceStatus {
  if (latestIndex === 0) {
    return 'only';
  }
  if (changeGbp === null) {
    return firstIndex === latestIndex ? 'new' : 'returned';
  }
  if (changeGbp < 0) {
    return 'down';
  }
  return changeGbp > 0 ? 'up' : 'same';
}
