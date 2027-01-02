// A like-for-like price index per form factor across snapshots (ADR-0026).
// A median of asking prices follows the mix of models and sellers. The
// index compares each listing with itself, so a mix change cannot move it.

export interface TrendListing {
  readonly id: string;
  readonly formFactor: string;
  readonly priceGbp: number;
}

export interface TrendSnapshot {
  readonly date: string;
  readonly listings: readonly TrendListing[];
  /** The default profile's ranked listing ids. */
  readonly rankedIds: readonly string[];
}

export interface TrendPoint {
  readonly date: string;
  /** Ranked listings of this form factor. */
  readonly listed: number;
  readonly medianGbp: number;
  /** Listings ranked in this snapshot and the one before. */
  readonly matched: number;
  readonly drops: number;
  readonly rises: number;
  /** 100 on the form factor's first snapshot. */
  readonly index: number;
}

export interface TrendSeries {
  readonly formFactor: string;
  readonly points: readonly TrendPoint[];
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? (sorted[middle] ?? 0)
    : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
}

/** The trend per form factor, from snapshots oldest first. */
export function marketTrend(
  snapshots: readonly TrendSnapshot[],
): TrendSeries[] {
  const prices = snapshots.map(snapshot => {
    const ranked = new Set(snapshot.rankedIds);
    const byForm = new Map<string, Map<string, number>>();
    for (const listing of snapshot.listings) {
      if (!ranked.has(listing.id)) continue;
      const form = byForm.get(listing.formFactor) ?? new Map<string, number>();
      form.set(listing.id, listing.priceGbp);
      byForm.set(listing.formFactor, form);
    }
    return byForm;
  });
  const forms = [...new Set(prices.flatMap(byForm => [...byForm.keys()]))];

  return forms.sort().map(formFactor => {
    const points: TrendPoint[] = [];
    let index = 100;
    let previous: ReadonlyMap<string, number> | undefined;
    snapshots.forEach((snapshot, position) => {
      const current = prices[position]?.get(formFactor);
      if (current === undefined) return;
      const ratios = [...current].flatMap(([id, price]) => {
        const before = previous?.get(id);
        return before === undefined ? [] : [price / before];
      });
      if (ratios.length > 0) {
        const logMean =
          ratios.reduce((sum, ratio) => sum + Math.log(ratio), 0) /
          ratios.length;
        index *= Math.exp(logMean);
      }
      points.push({
        date: snapshot.date,
        listed: current.size,
        medianGbp: median([...current.values()]),
        matched: ratios.length,
        drops: ratios.filter(ratio => ratio < 1).length,
        rises: ratios.filter(ratio => ratio > 1).length,
        index,
      });
      previous = current;
    });
    return {formFactor, points};
  });
}
