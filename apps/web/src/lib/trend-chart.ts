// The market trend as an SVG line chart built at build time (ADR-0026).
// One axis, one line per form factor, and a label at each line end. Each
// point carries an SVG title, which browsers show as a tooltip without
// script. The page adds a legend and a table view.

import type {TrendSeries} from './market-trend.js';

const WIDTHS = {wide: 720, narrow: 400} as const;
const HEIGHT = 280;
const MARGIN = {top: 20, right: 96, bottom: 36, left: 56};
const MARKER_RADIUS = 4;
const LABEL_GAP = 16;
/** The y range never spans less than this, so noise does not look like a trend. */
const MIN_SPAN = 4;

const KNOWN_FORMS = new Set(['laptop', 'desktop']);

export function formLabel(formFactor: string): string {
  return formFactor.charAt(0).toUpperCase() + formFactor.slice(1);
}

/** The CSS class that colours a form factor. Colour follows the entity. */
export function formClass(formFactor: string): string {
  return KNOWN_FORMS.has(formFactor) ? `trend-${formFactor}` : 'trend-other';
}

function escapeXml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function tickStep(span: number): number {
  for (const step of [0.5, 1, 2, 5, 10, 20, 50]) {
    if (span / step <= 6) return step;
  }
  return 100;
}

/** Spreads end labels so no two sit closer than LABEL_GAP. */
function spread(positions: readonly number[]): number[] {
  const order = positions
    .map((value, index) => ({value, index}))
    .sort((a, b) => a.value - b.value);
  const placed: number[] = Array.from({length: positions.length}, () => 0);
  let last = -Infinity;
  for (const {value, index} of order) {
    const next = Math.max(value, last + LABEL_GAP);
    placed[index] = next;
    last = next;
  }
  return placed;
}

export interface TrendChartOptions {
  /** CSS shows the wide chart on large screens and the narrow one on small. */
  readonly variant?: keyof typeof WIDTHS;
}

export function renderTrendChart(
  trend: readonly TrendSeries[],
  {variant = 'wide'}: TrendChartOptions = {},
): string {
  const WIDTH = WIDTHS[variant];
  const titleId = `trend-chart-title-${variant}`;
  const points = trend.flatMap(series => series.points);
  const values = points.map(point => point.index);
  const low = Math.min(100, ...values);
  const high = Math.max(100, ...values);
  const middle = (low + high) / 2;
  const half = Math.max(MIN_SPAN, high - low + 1) / 2;
  const step = tickStep(half * 2);
  const bottom = Math.floor((middle - half) / step) * step;
  const top = Math.ceil((middle + half) / step) * step;

  const days = (date: string): number =>
    Date.parse(`${date}T00:00:00Z`) / 86_400_000;
  const dates = [...new Set(points.map(point => point.date))].sort();
  const first = days(dates[0] ?? '1970-01-01');
  const range = days(dates.at(-1) ?? '1970-01-01') - first;
  const plotWidth = WIDTH - MARGIN.left - MARGIN.right;
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const x = (date: string): number =>
    MARGIN.left +
    (range === 0 ? plotWidth / 2 : ((days(date) - first) / range) * plotWidth);
  const y = (value: number): number =>
    MARGIN.top + ((top - value) / (top - bottom)) * plotHeight;
  const round = (value: number): string => value.toFixed(1);

  const grid: string[] = [];
  for (let tick = bottom; tick <= top + step / 2; tick += step) {
    const at = round(y(tick));
    grid.push(
      `<line class="${tick === 100 ? 'trend-base' : 'trend-grid'}" x1="${MARGIN.left}" y1="${at}" x2="${WIDTH - MARGIN.right}" y2="${at}"/>`,
      `<text class="trend-label" x="${MARGIN.left - 8}" y="${round(y(tick) + 4)}" text-anchor="end">${tick.toFixed(step < 1 ? 1 : 0)}</text>`,
    );
  }
  const dateLabels = [
    `<text class="trend-label" x="${MARGIN.left}" y="${HEIGHT - 12}" text-anchor="start">${escapeXml(dates[0] ?? '')}</text>`,
    dates.length > 1
      ? `<text class="trend-label" x="${WIDTH - MARGIN.right}" y="${HEIGHT - 12}" text-anchor="end">${escapeXml(dates.at(-1) ?? '')}</text>`
      : '',
  ];

  const ends = spread(
    trend.map(series => y(series.points.at(-1)?.index ?? 100) + 4),
  );
  const series = trend.map((line, position) => {
    const name = formLabel(line.formFactor);
    const path =
      line.points.length > 1
        ? `<path class="trend-line" d="M${line.points.map(point => `${round(x(point.date))},${round(y(point.index))}`).join('L')}"/>`
        : '';
    const markers = line.points
      .map(
        point =>
          `<circle class="trend-point" cx="${round(x(point.date))}" cy="${round(y(point.index))}" r="${MARKER_RADIUS}"><title>${escapeXml(`${name}, ${point.date}: index ${point.index.toFixed(1)}, ${point.matched} matched listings`)}</title></circle>`,
      )
      .join('');
    const last = line.points.at(-1);
    const label =
      last === undefined
        ? ''
        : `<text class="trend-end" x="${round(x(last.date) + 10)}" y="${round(ends[position] ?? 0)}">${escapeXml(`${name} ${last.index.toFixed(1)}`)}</text>`;
    return `<g class="${formClass(line.formFactor)}">${path}${markers}${label}</g>`;
  });

  const summary = trend
    .map(
      line =>
        `${formLabel(line.formFactor)} ${(line.points.at(-1)?.index ?? 100).toFixed(1)}`,
    )
    .join(', ');
  return `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="${titleId}" class="trend-chart trend-${variant}"><title id="${titleId}">${escapeXml(`Like-for-like price index, 100 at each form factor's first snapshot. Latest: ${summary}`)}</title>${grid.join('')}${dateLabels.join('')}${series.join('')}</svg>`;
}
