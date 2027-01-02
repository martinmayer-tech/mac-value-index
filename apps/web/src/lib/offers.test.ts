import {beforeAll, describe, expect, it} from 'vitest';

import {offerIndex, offersFor} from './offers.js';
import {buildRankingData} from './ranking-data.js';
import type {RankingRow} from './ranking-data.js';
import {fixtureHistory, fixtureResults} from './test-fixture.js';

let base: RankingRow;

beforeAll(async () => {
  const data = buildRankingData(await fixtureResults(), await fixtureHistory());
  const first = data.rows[0];
  if (first === undefined) throw new Error('no rows');
  base = first;
});

const offer = (
  id: string,
  priceGbp: number,
  seller: string,
  ramGb = 16,
): RankingRow => ({
  ...base,
  id,
  model: 'MacBook Air 13-inch',
  chipLabel: 'M4',
  ramGb,
  ssdGb: 512,
  priceGbp,
  seller,
});

describe('req-001-offer-grouping: group and sort offers', () => {
  it('AC-1: groups a configuration cheapest first, ties by seller', () => {
    const first = offer('a', 999, 'Apple UK');
    const rows = [
      first,
      offer('b', 899, 'MacFinder'),
      offer('c', 899, 'Hoxton Macs'),
      offer('d', 1299, 'Apple UK', 24),
    ];
    const index = offerIndex(rows);
    expect(offersFor(first, index).map(row => row.id)).toEqual(['c', 'b', 'a']);
  });

  it('AC-2: a configuration with one offer gives an empty list', () => {
    const lone = offer('d', 1299, 'Apple UK', 24);
    const rows = [offer('a', 999, 'Apple UK'), lone];
    expect(offersFor(lone, offerIndex(rows))).toEqual([]);
  });
});
