import {beforeAll, describe, expect, it} from 'vitest';

import {buildRankingData} from './ranking-data.js';
import type {RankingData} from './ranking-data.js';
import {fixtureHistory, fixtureResults} from './test-fixture.js';
import {rowPriceSummary} from './view-state.js';
import {
  MAX_WATCHED,
  parseWatchlist,
  toggleWatch,
  watchSummary,
} from './watchlist.js';

const DROPPED = '929b0237a33eb2ef';
const id = (n: number): string => n.toString(16).padStart(16, '0');

let data: RankingData;

beforeAll(async () => {
  data = buildRankingData(await fixtureResults(), await fixtureHistory());
});

describe('req-001-watch-store: parse, toggle, and summarise', () => {
  it('AC-1: keeps unique good ids, caps the list, and toggles', () => {
    const many = Array.from({length: 60}, (_, n) => id(n));
    const stored = JSON.stringify([id(1), id(1), 'not-an-id', 7, ...many]);
    const parsed = parseWatchlist(stored);
    expect(parsed).toHaveLength(MAX_WATCHED);
    expect(new Set(parsed).size).toBe(MAX_WATCHED);
    expect(parsed[0]).toBe(id(1));
    expect(parseWatchlist('{oops')).toEqual([]);
    expect(parseWatchlist(null)).toEqual([]);
    expect(parseWatchlist('{"a":1}')).toEqual([]);
    expect(toggleWatch([id(1)], id(2))).toEqual([id(1), id(2)]);
    expect(toggleWatch([id(1), id(2)], id(1))).toEqual([id(2)]);
    expect(toggleWatch(parsed, id(99))).toEqual(parsed);
  });

  it('AC-2: counts listed watched ids and their drops', () => {
    const steady = data.rows.find(
      row => rowPriceSummary(data, row).status === 'same',
    );
    if (steady === undefined) throw new Error('no steady row');
    expect(watchSummary(data, [DROPPED, steady.id, id(3)])).toEqual({
      listed: 2,
      drops: 1,
    });
  });
});
