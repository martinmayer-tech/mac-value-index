import {beforeAll, describe, expect, it} from 'vitest';

import {buildRankingData} from './ranking-data.js';
import type {RankingData} from './ranking-data.js';
import {fixtureHistory, fixtureResults} from './test-fixture.js';
import {
  buildView,
  decodeViewState,
  defaultViewState,
  encodeViewState,
  hasPriceHistory,
  rowPriceSummary,
} from './view-state.js';

let data: RankingData;
let single: RankingData;

beforeAll(async () => {
  const results = await fixtureResults();
  data = buildRankingData(results, await fixtureHistory());
  single = buildRankingData(results);
});

describe('req-002-change-column: change, drops filter and sort', () => {
  it('AC-1: gives each row its change, with 10 drops', () => {
    expect(data.historyDates).toEqual(['2026-10-31', '2026-11-14']);
    const statuses = data.rows.map(row => rowPriceSummary(data, row).status);
    expect(statuses.filter(status => status === 'down')).toHaveLength(10);
    expect(statuses.filter(status => status === 'new')).toHaveLength(9);
    expect(statuses.every(status => status !== 'only')).toBe(true);
  });

  it('AC-2: filters to drops, sorts the largest first, and round-trips', () => {
    const state = decodeViewState('drop=1&sort=change', data);
    expect(state.priceDropsOnly).toBe(true);
    expect(state.direction).toBe('asc');
    const {rows} = buildView(data, state);
    expect(rows).toHaveLength(10);
    const changes = rows.map(row => rowPriceSummary(data, row).changeGbp ?? 0);
    expect(changes).toEqual([...changes].sort((a, b) => a - b));
    expect(changes.every(change => change < 0)).toBe(true);
    expect(encodeViewState(state, data)).toBe('drop=1&sort=change&dir=asc');
  });

  it('AC-2: sorts rows with no change last in both directions', () => {
    for (const direction of ['asc', 'desc'] as const) {
      const {rows} = buildView(data, {
        ...defaultViewState(data),
        sort: 'change',
        direction,
      });
      const tail = rows.slice(-9);
      expect(
        tail.every(row => rowPriceSummary(data, row).changeGbp === null),
      ).toBe(true);
    }
  });

  it('AC-3: has no history and ignores drop=1 with one snapshot', () => {
    expect(hasPriceHistory(single)).toBe(false);
    expect(decodeViewState('drop=1', single).priceDropsOnly).toBe(false);
    expect(
      single.rows.every(row => rowPriceSummary(single, row).status === 'only'),
    ).toBe(true);
  });
});
