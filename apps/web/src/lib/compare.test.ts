import {beforeAll, describe, expect, it} from 'vitest';

import {MAX_COMPARE, toggleCompare} from './compare.js';
import {buildRankingData} from './ranking-data.js';
import type {RankingData} from './ranking-data.js';
import {fixtureHistory, fixtureResults} from './test-fixture.js';
import {decodeViewState, encodeViewState} from './view-state.js';

let data: RankingData;

beforeAll(async () => {
  data = buildRankingData(await fixtureResults(), await fixtureHistory());
});

describe('req-001-compare-state: compare set', () => {
  it('AC-1: adds up to four ids and removes a present one', () => {
    expect(MAX_COMPARE).toBe(4);
    const four = ['a', 'b', 'c', 'd'];
    expect(toggleCompare(four, 'e')).toEqual(four);
    expect(toggleCompare(four, 'b')).toEqual(['a', 'c', 'd']);
    expect(toggleCompare(['a'], 'b')).toEqual(['a', 'b']);
  });

  it('AC-2: cmp drops unknown and repeated ids and keeps the first four', () => {
    const [a, b, c, d, e] = data.rows.map(row => row.id);
    const state = decodeViewState(`cmp=${a},nope,${b},${a}`, data);
    expect(state.compare).toEqual([a, b]);
    expect(encodeViewState(state, data)).toBe(`cmp=${a}%2C${b}`);
    expect(
      decodeViewState(`cmp=${[a, b, c, d, e].join(',')}`, data).compare,
    ).toEqual([a, b, c, d]);
  });
});
