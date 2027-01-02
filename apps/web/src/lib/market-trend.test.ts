import {describe, expect, it} from 'vitest';

import {marketTrend} from './market-trend.js';
import type {TrendSnapshot} from './market-trend.js';

const item = (id: string, formFactor: string, priceGbp: number) => ({
  id,
  formFactor,
  priceGbp,
});

function snapshot(
  date: string,
  listings: ReturnType<typeof item>[],
  rankedIds = listings.map(listing => listing.id),
): TrendSnapshot {
  return {date, listings, rankedIds};
}

describe('req-001-trend-figures: like-for-like index per form factor', () => {
  it('AC-1: chains the geometric mean of matched ratios', () => {
    const trend = marketTrend([
      snapshot('2026-11-01', [
        item('a', 'laptop', 1000),
        item('b', 'laptop', 2000),
      ]),
      snapshot('2026-11-08', [
        item('a', 'laptop', 900),
        item('b', 'laptop', 2000),
      ]),
      snapshot('2026-11-15', [
        item('a', 'laptop', 945),
        item('c', 'laptop', 500),
      ]),
    ]);
    const laptop = trend.find(series => series.formFactor === 'laptop');
    expect(laptop?.points.map(point => point.index)).toEqual([
      100,
      expect.closeTo(94.868, 3),
      expect.closeTo(99.612, 3),
    ]);
    expect(
      laptop?.points.map(point => [point.matched, point.drops, point.rises]),
    ).toEqual([
      [0, 0, 0],
      [2, 1, 0],
      [1, 0, 1],
    ]);
  });

  it('AC-2: starts late form factors at 100, holds on no match, and takes medians of ranked rows', () => {
    const trend = marketTrend([
      snapshot('2026-11-01', [item('a', 'laptop', 1000)]),
      snapshot(
        '2026-11-08',
        [
          item('a', 'laptop', 1000),
          item('d', 'desktop', 800),
          item('e', 'desktop', 1200),
          item('x', 'desktop', 9),
        ],
        ['a', 'd', 'e'],
      ),
      snapshot('2026-11-15', [
        item('f', 'laptop', 700),
        item('d', 'desktop', 880),
        item('e', 'desktop', 1200),
      ]),
    ]);
    const desktop = trend.find(series => series.formFactor === 'desktop');
    const laptop = trend.find(series => series.formFactor === 'laptop');
    expect(desktop?.points.map(point => point.date)).toEqual([
      '2026-11-08',
      '2026-11-15',
    ]);
    expect(desktop?.points[0]).toMatchObject({
      index: 100,
      listed: 2,
      medianGbp: 1000,
    });
    expect(desktop?.points[1]?.index).toBeCloseTo(104.881, 3);
    expect(laptop?.points[2]).toMatchObject({
      index: 100,
      matched: 0,
      medianGbp: 700,
    });
  });
});
