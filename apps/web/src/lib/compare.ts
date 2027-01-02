// Side-by-side comparison of up to four listings in the find island.

import {
  changeLabel,
  conditionLabel,
  formatGbp,
  formatNumber,
  formatStorage,
  llmClassText,
  savingLabel,
} from './format.js';
import {decodePriceHistory, priceSummary} from './price-history.js';
import type {RankingData, RankingRow} from './ranking-data.js';
import {newPriceIndex, savingFor} from './saving.js';
import type {RankedFigures} from './view-state.js';

/** Most listings one comparison holds. */
export const MAX_COMPARE = 4;

/** Adds `id` when the set has room, or removes it when present. */
export function toggleCompare(
  compare: readonly string[],
  id: string,
): readonly string[] {
  if (compare.includes(id)) {
    return compare.filter(existing => existing !== id);
  }
  return compare.length < MAX_COMPARE ? [...compare, id] : compare;
}

/** Known, distinct ids in order, at most MAX_COMPARE. */
export function cleanCompare(
  ids: readonly string[],
  known: ReadonlySet<string>,
): readonly string[] {
  return [...new Set(ids)].filter(id => known.has(id)).slice(0, MAX_COMPARE);
}

export interface CompareCell {
  readonly text: string;
  /**
   * The best value in a numeric row. Ties mark every tied cell, unless
   * every cell ties.
   */
  readonly best: boolean;
}

export interface CompareRow {
  readonly label: string;
  readonly cells: readonly CompareCell[];
}

export interface CompareTable {
  readonly columns: readonly RankingRow[];
  readonly rows: readonly CompareRow[];
}

type Better = 'lower' | 'higher';

interface Attribute {
  readonly label: string;
  readonly text: (
    row: RankingRow,
    figures: RankedFigures | undefined,
  ) => string;
  /** The number behind the text, or null when the row has none. */
  readonly value?: (
    row: RankingRow,
    figures: RankedFigures | undefined,
  ) => number | null;
  readonly better?: Better;
}

function markBest(
  values: readonly (number | null)[],
  better: Better | undefined,
): readonly boolean[] {
  const known = values.filter((value): value is number => value !== null);
  if (better === undefined || values.length < 2 || known.length === 0) {
    return values.map(() => false);
  }
  const best = better === 'lower' ? Math.min(...known) : Math.max(...known);
  // When every cell ties, no cell stands out.
  if (values.every(value => value === best)) {
    return values.map(() => false);
  }
  return values.map(value => value === best);
}

/**
 * One column per compared listing, in `ids` order, and one row per
 * attribute. Scores come from `figures`, the current weighting's.
 * `baseProfileId` names the profile behind the LLM class.
 */
export function compareTable(
  data: RankingData,
  figures: ReadonlyMap<string, RankedFigures>,
  baseProfileId: string,
  ids: readonly string[],
): CompareTable {
  const byId = new Map(data.rows.map(row => [row.id, row]));
  const columns = ids
    .map(id => byId.get(id))
    .filter((row): row is RankingRow => row !== undefined);
  const notRanked = 'Not ranked';
  const verified = (value: number | null, unit = ''): string =>
    value === null ? 'Not verified' : `${formatNumber(value)}${unit}`;
  const attributes: Attribute[] = [
    {
      label: 'Price',
      text: row => formatGbp(row.priceGbp),
      value: row => row.priceGbp,
      better: 'lower',
    },
  ];
  if (data.historyDates.length > 1) {
    attributes.push({
      label: 'Change',
      text: row =>
        changeLabel(
          priceSummary(data.historyDates, decodePriceHistory(row.priceHistory)),
        ),
    });
  }
  const newPrices = newPriceIndex(data.rows);
  if (columns.some(row => savingFor(row, newPrices) !== null)) {
    attributes.push({
      label: 'Against new',
      text: row => {
        const saving = savingFor(row, newPrices);
        return saving === null ? 'No reference' : savingLabel(saving);
      },
      value: row => savingFor(row, newPrices)?.savingGbp ?? null,
      better: 'higher',
    });
  }
  attributes.push(
    {
      label: 'Rank',
      text: (_, f) => (f === undefined ? notRanked : String(f.rank)),
      value: (_, f) => f?.rank ?? null,
      better: 'lower',
    },
    {
      label: 'Value score',
      text: (_, f) =>
        f === undefined ? notRanked : formatNumber(f.valueScore, 2),
      value: (_, f) => f?.valueScore ?? null,
      better: 'higher',
    },
    {
      label: 'Capability',
      text: (_, f) =>
        f === undefined ? notRanked : formatNumber(f.capabilityScore, 1),
      value: (_, f) => f?.capabilityScore ?? null,
      better: 'higher',
    },
    {label: 'Hardware', text: row => row.chipLabel},
    {
      label: 'Multi-core',
      text: row => verified(row.multiCore),
      value: row => row.multiCore,
      better: 'higher',
    },
    {
      label: 'Single-core',
      text: row => verified(row.singleCore),
      value: row => row.singleCore,
      better: 'higher',
    },
    {
      label: `GPU (${data.gpuLabel})`,
      text: row => verified(row.gpuScore),
      value: row => row.gpuScore,
      better: 'higher',
    },
    {
      label: 'Memory bandwidth',
      text: row => verified(row.memoryBandwidthGbPerSec, ' GB/s'),
      value: row => row.memoryBandwidthGbPerSec,
      better: 'higher',
    },
    {
      label: 'Memory',
      text: row => `${row.ramGb}GB`,
      value: row => row.ramGb,
      better: 'higher',
    },
    {
      label: 'Storage',
      text: row => formatStorage(row.ssdGb),
      value: row => row.ssdGb,
      better: 'higher',
    },
    {
      label: 'Local LLMs',
      text: row => {
        const base = row.figures[baseProfileId];
        if (base === undefined) {
          return notRanked;
        }
        return llmClassText(base.modelClass, data.modelClasses[0] ?? '');
      },
    },
    {
      label: 'Warranty',
      text: row =>
        row.warrantyMonths === null
          ? 'Not stated'
          : `${row.warrantyMonths} months`,
      value: row => row.warrantyMonths,
      better: 'higher',
    },
    {label: 'Condition', text: row => conditionLabel(row.condition)},
    {
      label: 'Seller',
      text: row =>
        row.grade === null ? row.seller : `${row.seller}, ${row.grade}`,
    },
  );
  return {
    columns,
    rows: attributes.map(attribute => {
      const best = markBest(
        columns.map(row => attribute.value?.(row, figures.get(row.id)) ?? null),
        attribute.better,
      );
      return {
        label: attribute.label,
        cells: columns.map((row, index) => ({
          text: attribute.text(row, figures.get(row.id)),
          best: best[index] ?? false,
        })),
      };
    }),
  };
}
