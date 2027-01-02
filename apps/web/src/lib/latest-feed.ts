// The feed entries for the latest snapshot, shared by both feed files.

import {feedEntries} from './price-feed.js';
import type {FeedEntry} from './price-feed.js';
import {buildRankingData} from './ranking-data.js';
import {getLatestSnapshot, getSnapshots, priceSeriesUpTo} from './snapshots.js';

export interface LatestFeed {
  readonly snapshotDate: string;
  readonly previousDate: string | null;
  readonly entries: readonly FeedEntry[];
}

export async function getLatestFeed(): Promise<LatestFeed> {
  const latest = await getLatestSnapshot();
  const previous =
    (await getSnapshots()).find(entry => entry.data.date < latest.data.date) ??
    null;
  const data = buildRankingData(
    latest.data.results,
    await priceSeriesUpTo(latest),
  );
  return {
    snapshotDate: latest.data.date,
    previousDate: previous?.data.date ?? null,
    entries: feedEntries(data, previous?.data.results ?? null),
  };
}
