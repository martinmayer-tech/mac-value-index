// The reader's watchlist, kept in local storage by the find island
// (ADR-0025). Nothing leaves the browser.

import type {RankingData} from './ranking-data.js';
import {rowPriceSummary} from './view-state.js';

export const WATCHLIST_KEY = 'mvi-watchlist-v1';
export const MAX_WATCHED = 50;
const LISTING_ID = /^[0-9a-f]{16}$/;

/** Unique listing ids from stored text, oldest first. Bad text gives []. */
export function parseWatchlist(stored: string | null): string[] {
  if (stored === null) return [];
  let data: unknown;
  try {
    data = JSON.parse(stored);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const ids: string[] = [];
  for (const item of data) {
    if (
      typeof item === 'string' &&
      LISTING_ID.test(item) &&
      !ids.includes(item)
    ) {
      ids.push(item);
    }
    if (ids.length === MAX_WATCHED) break;
  }
  return ids;
}

/** Adds a missing id at the end, removes a present one. Full lists refuse. */
export function toggleWatch(ids: readonly string[], id: string): string[] {
  if (ids.includes(id)) return ids.filter(item => item !== id);
  if (ids.length >= MAX_WATCHED) return [...ids];
  return [...ids, id];
}

export interface WatchSummary {
  /** Watched ids ranked in this snapshot. */
  readonly listed: number;
  /** Of those, how many fell in price since the previous snapshot. */
  readonly drops: number;
}

export function watchSummary(
  data: RankingData,
  ids: readonly string[],
): WatchSummary {
  const watched = new Set(ids);
  const rows = data.rows.filter(row => watched.has(row.id));
  return {
    listed: rows.length,
    drops: rows.filter(row => rowPriceSummary(data, row).status === 'down')
      .length,
  };
}
