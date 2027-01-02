import {describe, expect, it} from 'vitest';

import {renderPriceChart} from './price-chart.js';

const count = (svg: string, pattern: RegExp): number =>
  svg.match(pattern)?.length ?? 0;

describe('req-001-price-chart: SVG price chart', () => {
  it('AC-1: breaks the line at gaps and titles each point', () => {
    const svg = renderPriceChart(
      ['2026-11-29', '2026-12-06', '2026-12-28', '2027-01-02', '2027-01-09'],
      [1000, 980, null, 900, 950],
    );
    expect(count(svg, /<path class="price-line"/g)).toBe(2);
    expect(count(svg, /<circle /g)).toBe(4);
    expect(svg).toContain('<title>2026-11-29: £1,000</title>');
    expect(svg).toContain('<title>2027-01-02: £900</title>');
    expect(svg).toContain('<title>2027-01-09: £950</title>');
    expect(svg).toContain('>£900</text>');
    expect(svg).toContain('>£1,000</text>');
    expect(svg).toContain('>2026-11-29</text>');
    expect(svg).toContain('>2027-01-09</text>');
    expect(svg).toMatch(/^<svg [^>]*role="img"/);
  });

  it('AC-2: draws one marker and no line for one price', () => {
    const svg = renderPriceChart(['2027-01-02'], [900]);
    expect(count(svg, /<path class="price-line"/g)).toBe(0);
    expect(count(svg, /<circle /g)).toBe(1);
  });
});

describe('req-001-price-chart: calendar spacing', () => {
  it('AC-1: spaces points by date, not by index', () => {
    const svg = renderPriceChart(
      ['2026-12-01', '2026-12-02', '2026-12-31'],
      [900, 900, 900],
    );
    const xs = [...svg.matchAll(/<circle [^>]*cx="([\d.]+)"/g)].map(m =>
      Number(m[1]),
    );
    expect(xs).toHaveLength(3);
    const [a = 0, b = 0, c = 0] = xs;
    expect((b - a) / (c - a)).toBeCloseTo(1 / 30, 2);
  });
});
