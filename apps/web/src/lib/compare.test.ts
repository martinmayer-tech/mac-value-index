import {beforeAll, describe, expect, it} from 'vitest';

import {compareTable, MAX_COMPARE, toggleCompare} from './compare.js';
import {buildRankingData} from './ranking-data.js';
import type {RankingData} from './ranking-data.js';
import {fixtureHistory, fixtureResults} from './test-fixture.js';
import {
  decodeViewState,
  defaultViewState,
  encodeViewState,
  rankedFigures,
} from './view-state.js';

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

describe('req-002-compare-table: rows and best cells', () => {
  const figuresOf = () => {
    const state = defaultViewState(data);
    return rankedFigures(data, state.weighting, state.custom);
  };
  const rowOf = (table: ReturnType<typeof compareTable>, label: string) => {
    const row = table.rows.find(candidate => candidate.label === label);
    if (row === undefined) {
      throw new Error(`No ${label} row`);
    }
    return row;
  };

  it('AC-1: marks the cheapest price and the highest value score', () => {
    const ids = data.rows.slice(0, 3).map(row => row.id);
    const table = compareTable(data, figuresOf(), data.defaultProfileId, ids);
    expect(table.columns.map(column => column.id)).toEqual(ids);
    const prices = table.columns.map(column => column.priceGbp);
    const price = rowOf(table, 'Price');
    const cheapest = Math.min(...prices);
    expect(price.cells.map(cell => cell.best)).toEqual(
      prices.map(value => value === cheapest),
    );
    const figures = figuresOf();
    const values = ids.map(id => figures.get(id)?.valueScore ?? 0);
    const top = Math.max(...values);
    expect(rowOf(table, 'Value score').cells.map(cell => cell.best)).toEqual(
      values.map(value => value === top),
    );
    expect(rowOf(table, 'Rank').cells.map(cell => cell.text)).toEqual(
      ids.map(id => String(figures.get(id)?.rank)),
    );
    for (const label of ['Change', 'Memory', 'Storage', 'Seller']) {
      expect(rowOf(table, label).cells).toHaveLength(3);
    }
  });

  it('marks nothing when every cell ties, and names the smallest LLM class plainly', () => {
    const [first] = data.rows;
    const id = first?.id ?? '';
    const table = compareTable(data, figuresOf(), data.defaultProfileId, [
      id,
      id,
    ]);
    expect(table.rows.flatMap(row => row.cells).some(cell => cell.best)).toBe(
      false,
    );
    const llm = table.rows.find(row => row.label === 'Local LLMs');
    expect(llm?.cells.every(cell => !cell.text.startsWith('Up to below'))).toBe(
      true,
    );
  });

  it('AC-2: marks nothing for one column', () => {
    const [first] = data.rows;
    const table = compareTable(data, figuresOf(), data.defaultProfileId, [
      first?.id ?? '',
    ]);
    expect(table.rows.flatMap(row => row.cells).some(cell => cell.best)).toBe(
      false,
    );
  });

  it('req-002-saving-display AC-2: adds an Against new row', () => {
    const fresh = data.rows.find(row => row.condition === 'new');
    const ids = ['2523bdf66f2f5832', fresh?.id ?? ''];
    const table = compareTable(data, figuresOf(), data.defaultProfileId, ids);
    expect(rowOf(table, 'Against new').cells.map(cell => cell.text)).toEqual([
      '£230 less than new (15%)',
      'No reference',
    ]);
    const others = data.rows
      .filter(row => row.condition === 'new')
      .slice(0, 2)
      .map(row => row.id);
    const plain = compareTable(
      data,
      figuresOf(),
      data.defaultProfileId,
      others,
    );
    expect(plain.rows.some(row => row.label === 'Against new')).toBe(false);
  });
});
