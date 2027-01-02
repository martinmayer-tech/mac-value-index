// A listing's price in each snapshot, as an SVG line chart built at
// build time. One series, so no legend. Each point carries an SVG title,
// which browsers show as a tooltip without script.

import {formatGbp} from './format.js';

const WIDTH = 640;
const HEIGHT = 240;
const MARGIN = {top: 20, right: 24, bottom: 36, left: 72};
const MARKER_RADIUS = 4;

/**
 * Renders the series. `prices[i]` is the price on `dates[i]`, or null when
 * no seller listed it then. The line breaks at each null.
 */
export function renderPriceChart(
  dates: readonly string[],
  prices: readonly (number | null)[],
): string {
  const listed = prices.filter((price): price is number => price !== null);
  const low = Math.min(...listed);
  const high = Math.max(...listed);
  // A flat series sits in the middle of the plot.
  const span = high - low || 1;
  const plotWidth = WIDTH - MARGIN.left - MARGIN.right;
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  // Snapshots are not evenly spaced, so x follows the calendar.
  const days = dates.map(date => Date.parse(`${date}T00:00:00Z`) / 86_400_000);
  const first = days[0] ?? 0;
  const range = (days.at(-1) ?? first) - first;
  const x = (index: number): number =>
    MARGIN.left +
    (range === 0
      ? plotWidth / 2
      : (((days[index] ?? first) - first) / range) * plotWidth);
  const y = (price: number): number =>
    high === low
      ? MARGIN.top + plotHeight / 2
      : MARGIN.top + ((high - price) / span) * plotHeight;
  const round = (value: number): string => value.toFixed(1);

  const segments: string[][] = [];
  let current: string[] = [];
  prices.forEach((price, index) => {
    if (price === null) {
      if (current.length > 0) segments.push(current);
      current = [];
      return;
    }
    current.push(`${round(x(index))},${round(y(price))}`);
  });
  if (current.length > 0) segments.push(current);

  const lines = segments
    .filter(points => points.length > 1)
    .map(points => `<path class="price-line" d="M${points.join('L')}"/>`);
  const markers = prices.flatMap((price, index) =>
    price === null
      ? []
      : [
          `<circle class="price-point" cx="${round(x(index))}" cy="${round(y(price))}" r="${MARKER_RADIUS}"><title>${dates[index] ?? ''}: ${formatGbp(price)}</title></circle>`,
        ],
  );
  const baseline = HEIGHT - MARGIN.bottom;
  const axis = [
    `<line class="price-axis" x1="${MARGIN.left}" y1="${baseline}" x2="${WIDTH - MARGIN.right}" y2="${baseline}"/>`,
    `<text class="price-label" x="${MARGIN.left - 8}" y="${round(y(high) + 4)}" text-anchor="end">${formatGbp(high)}</text>`,
    high === low
      ? ''
      : `<text class="price-label" x="${MARGIN.left - 8}" y="${round(y(low) + 4)}" text-anchor="end">${formatGbp(low)}</text>`,
    `<text class="price-label" x="${MARGIN.left}" y="${HEIGHT - 12}" text-anchor="start">${dates[0] ?? ''}</text>`,
    dates.length > 1
      ? `<text class="price-label" x="${WIDTH - MARGIN.right}" y="${HEIGHT - 12}" text-anchor="end">${dates.at(-1) ?? ''}</text>`
      : '',
  ].join('');
  return `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="price-chart-title" class="price-chart"><title id="price-chart-title">Price in each snapshot, from ${formatGbp(low)} to ${formatGbp(high)}</title>${axis}${lines.join('')}${markers.join('')}</svg>`;
}
