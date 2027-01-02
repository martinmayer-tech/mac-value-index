// Feed entries for the Atom feed and the JSON file (ADR-0020): each price
// drop since the previous snapshot, then each new top 10 pick per profile.

import {formatStorage} from './format.js';
import type {SiteResults} from './load-results.js';
import type {RankingData, RankingRow} from './ranking-data.js';
import {rowPriceSummary} from './view-state.js';

const TOP = 10;

export type FeedKind = 'drop' | 'pick';

export interface FeedEntry {
  /** Stable across builds: kind, profile for a pick, listing id, and date. */
  readonly id: string;
  readonly kind: FeedKind;
  readonly listingId: string;
  readonly model: string;
  readonly hardware: string;
  readonly seller: string;
  readonly condition: RankingRow['condition'];
  readonly priceGbp: number;
  readonly previousPriceGbp: number | null;
  readonly changeGbp: number | null;
  readonly profileId: string | null;
  readonly profileName: string | null;
  readonly rank: number | null;
  readonly sourceUrl: string;
}

function entry(
  row: RankingRow,
  fields: Pick<
    FeedEntry,
    | 'id'
    | 'kind'
    | 'previousPriceGbp'
    | 'changeGbp'
    | 'profileId'
    | 'profileName'
    | 'rank'
  >,
): FeedEntry {
  return {
    ...fields,
    listingId: row.id,
    model: row.model,
    hardware: `${row.chipLabel}, ${row.ramGb}GB, ${formatStorage(row.ssdGb)}`,
    seller: row.seller,
    condition: row.condition,
    priceGbp: row.priceGbp,
    sourceUrl: row.sourceUrl,
  };
}

/**
 * Drops, largest fall first, then picks per profile in rank order. With no
 * previous snapshot there is nothing to compare, so the list is empty.
 */
export function feedEntries(
  data: RankingData,
  previous: SiteResults | null,
): FeedEntry[] {
  if (previous === null) return [];
  const date = data.snapshotDate;
  const drops = data.rows
    .map(row => ({row, summary: rowPriceSummary(data, row)}))
    .filter(({summary}) => summary.status === 'down')
    .sort(
      (a, b) =>
        (a.summary.changeGbp ?? 0) - (b.summary.changeGbp ?? 0) ||
        a.row.id.localeCompare(b.row.id),
    )
    .map(({row, summary}) =>
      entry(row, {
        id: `drop:${row.id}:${date}`,
        kind: 'drop',
        previousPriceGbp: summary.previousPriceGbp,
        changeGbp: summary.changeGbp,
        profileId: null,
        profileName: null,
        rank: null,
      }),
    );
  const picks = data.profiles.flatMap(profile => {
    const before = new Set(
      (
        previous.profiles.find(result => result.profileId === profile.id)
          ?.ranking ?? []
      )
        .filter(ranked => ranked.rank <= TOP)
        .map(ranked => ranked.listingId),
    );
    return data.rows
      .flatMap(row => {
        const rank = row.figures[profile.id]?.rank;
        return rank !== undefined && rank <= TOP && !before.has(row.id)
          ? [{row, rank}]
          : [];
      })
      .sort((a, b) => a.rank - b.rank)
      .map(({row, rank}) =>
        entry(row, {
          id: `pick:${profile.id}:${row.id}:${date}`,
          kind: 'pick',
          previousPriceGbp: null,
          changeGbp: null,
          profileId: profile.id,
          profileName: profile.name,
          rank,
        }),
      );
  });
  return [...drops, ...picks];
}
