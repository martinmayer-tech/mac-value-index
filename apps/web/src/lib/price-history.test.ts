import {describe, expect, it} from 'vitest';

import {
  decodePriceHistory,
  encodePriceHistory,
  priceSeries,
  priceSummary,
} from './price-history.js';
import type {HistorySnapshot} from './price-history.js';

function snapshot(
  date: string,
  prices: Readonly<Record<string, number>>,
): HistorySnapshot {
  return {
    date,
    listings: Object.entries(prices).map(([id, priceGbp]) => ({id, priceGbp})),
  };
}

const SNAPSHOTS: readonly HistorySnapshot[] = [
  // Deliberately out of order: priceSeries sorts by date.
  snapshot('2026-12-28', {a: 1000, c: 950, d: 900, f: 500}),
  snapshot('2026-12-06', {a: 1000, c: 1000, d: 900, e: 700}),
  snapshot('2027-01-02', {a: 900, b: 800, c: 900, d: 900, e: 650, f: 550}),
];

describe('req-001-price-summary: price series', () => {
  it('aligns each listing with the dates, oldest first', () => {
    const {dates, series} = priceSeries(SNAPSHOTS);
    expect(dates).toEqual(['2026-12-06', '2026-12-28', '2027-01-02']);
    expect(series.get('a')).toEqual([1000, 1000, 900]);
    expect(series.get('b')).toEqual([null, null, 800]);
    expect(series.get('e')).toEqual([700, null, 650]);
  });
});

describe('req-001-price-summary: summary', () => {
  const {dates, series} = priceSeries(SNAPSHOTS);
  const summary = (id: string) => priceSummary(dates, series.get(id) ?? []);

  it('AC-1: gives a drop against the previous snapshot', () => {
    expect(summary('a')).toMatchObject({
      status: 'down',
      changeGbp: -100,
      previousPriceGbp: 1000,
      firstSeenDate: '2026-12-06',
    });
    expect(summary('f')).toMatchObject({status: 'up', changeGbp: 50});
    expect(summary('d')).toMatchObject({status: 'same', changeGbp: 0});
  });

  it('AC-2: gives new and returned with no change', () => {
    expect(summary('b')).toMatchObject({
      status: 'new',
      changeGbp: null,
      previousPriceGbp: null,
      firstSeenDate: '2027-01-02',
    });
    expect(summary('e')).toMatchObject({
      status: 'returned',
      changeGbp: null,
      previousPriceGbp: null,
    });
  });

  it('AC-3: marks the lowest price seen only after a higher price', () => {
    expect(summary('c')).toMatchObject({
      isLowest: true,
      lowestPriceGbp: 900,
      lowestDate: '2027-01-02',
    });
    expect(summary('d')).toMatchObject({
      isLowest: false,
      lowestPriceGbp: 900,
      lowestDate: '2026-12-06',
    });
    expect(summary('b').isLowest).toBe(false);
    expect(summary('f').isLowest).toBe(false);
  });

  it('gives only for a single snapshot', () => {
    const single = priceSeries([snapshot('2027-01-02', {a: 900})]);
    expect(priceSummary(single.dates, single.series.get('a') ?? [])).toEqual({
      status: 'only',
      changeGbp: null,
      previousPriceGbp: null,
      lowestPriceGbp: 900,
      lowestDate: '2027-01-02',
      isLowest: false,
      firstSeenDate: '2027-01-02',
    });
  });

  it('refuses a series not listed in the latest snapshot', () => {
    expect(() => priceSummary(dates, [900, 900, null])).toThrow(
      'not listed in the latest snapshot',
    );
  });
});

describe('price history encoding', () => {
  it('round-trips prices and gaps', () => {
    const prices = [1000, null, 900];
    expect(encodePriceHistory(prices)).toBe('1000,,900');
    expect(decodePriceHistory('1000,,900')).toEqual(prices);
    expect(decodePriceHistory(encodePriceHistory([800]))).toEqual([800]);
  });
});
