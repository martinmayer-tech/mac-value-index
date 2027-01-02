// The Find a Mac view: weighting, search, filters and sort.
//
// Under a published profile, ranks and scores are the backend's, copied
// from results.json. Under a custom weighting, listings are re-ranked in
// the browser with the shared @mvi/scoring code, the same code the
// backend uses, so the published weights reproduce the published ranking.
// Filtering and sorting never change a rank: a rank is always among every
// listing, filtered or not.

import type {
  Condition,
  DeviceClass,
  FormFactor,
  OperatingSystem,
} from '@mvi/contracts';
import {
  CONDITIONS,
  DEVICE_CLASSES,
  FORM_FACTORS,
  METRIC_KEYS,
  OPERATING_SYSTEMS,
} from '@mvi/contracts/constants';
import {compareScored, scoreListings} from '@mvi/scoring';
import type {ScoreInput} from '@mvi/scoring';

import {cleanCompare} from './compare.js';
import {
  conditionLabel,
  deviceClassLabel,
  formatStorage,
  osLabel,
} from './format.js';
import {decodePriceHistory, priceSummary} from './price-history.js';
import type {PriceSummary} from './price-history.js';
import type {RankingData, RankingRow} from './ranking-data.js';

export const SORT_KEYS = [
  'rank',
  'model',
  'chip',
  'ram',
  'ssd',
  'condition',
  'price',
  'change',
  'multiCore',
  'capability',
  'value',
] as const;
export type SortKey = (typeof SORT_KEYS)[number];
export type SortDirection = 'asc' | 'desc';

/** The weighting id for a reader's own weights. */
export const CUSTOM = 'custom';

/** Largest value of one custom importance slider. */
export const MAX_IMPORTANCE = 100;

export interface ViewState {
  /** A published profile id, or CUSTOM. */
  readonly weighting: string;
  /** Custom importance per metric, in METRIC_KEYS order (0 to 100). */
  readonly custom: readonly number[];
  /** Free-text search; every word must match. */
  readonly query: string;
  /** Empty means every condition. */
  readonly conditions: readonly Condition[];
  /** Empty means every seller. */
  readonly sellers: readonly string[];
  readonly formFactor: FormFactor | null;
  readonly deviceClass: DeviceClass | null;
  readonly os: OperatingSystem | null;
  readonly chipFamily: string | null;
  readonly minRamGb: number | null;
  readonly minSsdGb: number | null;
  readonly maxPriceGbp: number | null;
  /** Smallest acceptable local-LLM model class, for example "32B". */
  readonly minModelClass: string | null;
  readonly minMultiCore: number | null;
  readonly minGpu: number | null;
  readonly minYear: number | null;
  /** Keep only listings whose price fell since the previous snapshot. */
  readonly priceDropsOnly: boolean;
  /** Listing ids in the compare panel, in the order ticked. */
  readonly compare: readonly string[];
  readonly sort: SortKey;
  readonly direction: SortDirection;
}

/** One listing's rank and scores under the current weighting. */
export interface RankedFigures {
  readonly rank: number;
  readonly capabilityScore: number;
  readonly valueScore: number;
  /** Weighted score components, in METRIC_KEYS order. */
  readonly components: readonly number[];
}

function profileWeights(data: RankingData, id: string): readonly number[] {
  return (
    data.profiles.find(profile => profile.id === id)?.weights ??
    METRIC_KEYS.map(() => 20)
  );
}

export function defaultViewState(data: RankingData): ViewState {
  return {
    weighting: data.defaultProfileId,
    custom: profileWeights(data, data.defaultProfileId),
    query: '',
    conditions: [],
    sellers: [],
    formFactor: null,
    deviceClass: null,
    os: null,
    chipFamily: null,
    minRamGb: null,
    minSsdGb: null,
    maxPriceGbp: null,
    minModelClass: null,
    minMultiCore: null,
    minGpu: null,
    minYear: null,
    priceDropsOnly: false,
    compare: [],
    sort: 'rank',
    direction: 'asc',
  };
}

/** The direction a column sorts in when first chosen. */
export function initialDirection(key: SortKey): SortDirection {
  return key === 'multiCore' || key === 'capability' || key === 'value'
    ? 'desc'
    : 'asc';
}

/** The weights in use, in METRIC_KEYS order, summing to 100. */
export function weightsInUse(
  data: RankingData,
  state: Pick<ViewState, 'weighting' | 'custom'>,
): readonly number[] {
  return state.weighting === CUSTOM
    ? normalisedWeights(state.custom)
    : profileWeights(data, state.weighting);
}

/** Custom importance turned into weights that sum to 100. */
export function normalisedWeights(
  custom: readonly number[],
): readonly number[] {
  const total = custom.reduce((sum, value) => sum + value, 0);
  return total <= 0
    ? custom.map(() => 0)
    : custom.map(value => (value / total) * 100);
}

function isOneOf<T extends string>(
  values: readonly T[],
  candidate: string,
): candidate is T {
  return values.some(value => value === candidate);
}

function positiveNumber(text: string | null): number | null {
  if (text === null || text.trim() === '') {
    return null;
  }
  const value = Number(text);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function list(text: string | null): readonly string[] {
  return (text ?? '')
    .split(',')
    .map(item => item.trim())
    .filter(item => item !== '');
}

/** Reads a view from a URL query string, ignoring anything invalid. */
export function decodeViewState(query: string, data: RankingData): ViewState {
  const params = new URLSearchParams(query);
  const defaults = defaultViewState(data);
  const weighting = params.get('profile') ?? '';
  const sort = params.get('sort') ?? '';
  const direction = params.get('dir');
  const formFactor = params.get('form') ?? '';
  const chipFamily = params.get('chip');
  const deviceClass = params.get('class') ?? '';
  const os = params.get('os') ?? '';
  const modelClass = params.get('cls');
  const families = new Set(data.rows.map(row => row.chipFamily));
  const sellers = new Set(data.rows.map(row => row.seller));
  const sortKey = isOneOf(SORT_KEYS, sort) ? sort : defaults.sort;
  const custom = list(params.get('w')).map(Number);
  const validCustom =
    custom.length === METRIC_KEYS.length &&
    custom.every(
      value => Number.isFinite(value) && value >= 0 && value <= MAX_IMPORTANCE,
    ) &&
    custom.some(value => value > 0);
  return {
    weighting:
      weighting === CUSTOM ||
      data.profiles.some(option => option.id === weighting)
        ? weighting
        : defaults.weighting,
    custom: validCustom ? custom : defaults.custom,
    query: (params.get('q') ?? '').slice(0, 100),
    conditions: CONDITIONS.filter(condition =>
      list(params.get('condition')).includes(condition),
    ),
    sellers: list(params.get('seller')).filter(seller => sellers.has(seller)),
    formFactor: isOneOf(FORM_FACTORS, formFactor) ? formFactor : null,
    deviceClass: isOneOf(DEVICE_CLASSES, deviceClass) ? deviceClass : null,
    os: isOneOf(OPERATING_SYSTEMS, os) ? os : null,
    chipFamily:
      chipFamily !== null && families.has(chipFamily) ? chipFamily : null,
    minRamGb: positiveNumber(params.get('ram')),
    minSsdGb: positiveNumber(params.get('ssd')),
    maxPriceGbp: positiveNumber(params.get('price')),
    minModelClass:
      modelClass !== null && data.modelClasses.includes(modelClass)
        ? modelClass
        : null,
    minMultiCore: positiveNumber(params.get('mc')),
    minGpu: positiveNumber(params.get('gpu')),
    minYear: positiveNumber(params.get('year')),
    priceDropsOnly: hasPriceHistory(data) && params.get('drop') === '1',
    compare: cleanCompare(
      list(params.get('cmp')),
      new Set(data.rows.map(row => row.id)),
    ),
    sort: sortKey,
    direction:
      direction === 'asc' || direction === 'desc'
        ? direction
        : initialDirection(sortKey),
  };
}

/** Writes a view as a query string, leaving out defaults. */
export function encodeViewState(state: ViewState, data: RankingData): string {
  const params = new URLSearchParams();
  if (state.weighting !== data.defaultProfileId) {
    params.set('profile', state.weighting);
  }
  if (state.weighting === CUSTOM) {
    params.set('w', state.custom.join(','));
  }
  if (state.query.trim() !== '') {
    params.set('q', state.query.trim());
  }
  if (state.conditions.length > 0) {
    params.set(
      'condition',
      CONDITIONS.filter(c => state.conditions.includes(c)).join(','),
    );
  }
  if (state.sellers.length > 0) {
    params.set('seller', [...state.sellers].sort().join(','));
  }
  const optional: readonly (readonly [string, string | number | null])[] = [
    ['form', state.formFactor],
    ['class', state.deviceClass],
    ['os', state.os],
    ['chip', state.chipFamily],
    ['ram', state.minRamGb],
    ['ssd', state.minSsdGb],
    ['price', state.maxPriceGbp],
    ['cls', state.minModelClass],
    ['mc', state.minMultiCore],
    ['gpu', state.minGpu],
    ['year', state.minYear],
  ];
  for (const [key, value] of optional) {
    if (value !== null) {
      params.set(key, String(value));
    }
  }
  if (state.priceDropsOnly) {
    params.set('drop', '1');
  }
  if (state.compare.length > 0) {
    params.set('cmp', state.compare.join(','));
  }
  if (state.sort !== 'rank' || state.direction !== 'asc') {
    params.set('sort', state.sort);
    params.set('dir', state.direction);
  }
  return params.toString();
}

/**
 * Rank and scores for every listing under the current weighting. A
 * published profile's come from the backend. A custom weighting's are
 * calculated here with @mvi/scoring over every listing that has all five
 * metric inputs.
 */
export function rankedFigures(
  data: RankingData,
  weighting: string,
  custom: readonly number[],
): ReadonlyMap<string, RankedFigures> {
  if (weighting !== CUSTOM) {
    const figures = new Map<string, RankedFigures>();
    for (const row of data.rows) {
      const entry = row.figures[weighting];
      if (entry !== undefined) {
        figures.set(row.id, entry);
      }
    }
    return figures;
  }
  const inputs: ScoreInput[] = [];
  for (const row of data.rows) {
    const base = row.figures[data.defaultProfileId];
    if (
      base !== undefined &&
      row.multiCore !== null &&
      row.singleCore !== null &&
      row.gpuScore !== null &&
      // A PC has no bandwidth figure and scores on its GPU alone (ADR-0012).
      (row.memoryBandwidthGbPerSec !== null || row.deviceClass !== 'mac')
    ) {
      inputs.push({
        id: row.id,
        priceGbp: row.priceGbp,
        multiCore: row.multiCore,
        singleCore: row.singleCore,
        gpu: row.gpuScore,
        memoryBandwidthGbPerSec: row.memoryBandwidthGbPerSec,
        memoryHeadroomGb: base.memoryHeadroomGb,
        usableStorageGb: base.usableStorageGb,
      });
    }
  }
  const [
    multiCore = 0,
    memoryHeadroom = 0,
    gpuAndBandwidth = 0,
    singleCore = 0,
    usableStorage = 0,
  ] = normalisedWeights(custom);
  const scored = [
    ...scoreListings(inputs, {
      weights: {
        multiCore,
        memoryHeadroom,
        gpuAndBandwidth,
        singleCore,
        usableStorage,
      },
      gpuAndBandwidthSplit: data.gpuSplit,
    }),
  ].sort(compareScored);
  return new Map(
    scored.map((entry, index) => [
      entry.id,
      {
        rank: index + 1,
        capabilityScore: entry.capabilityScore,
        valueScore: entry.valueScore,
        components: METRIC_KEYS.map(key => entry.components[key].weighted),
      },
    ]),
  );
}

/** The text a search is matched against. */
export function searchText(row: RankingRow): string {
  return [
    row.model,
    row.chipLabel,
    row.chipFamily,
    `${row.ramGb}gb`,
    formatStorage(row.ssdGb),
    row.formFactor,
    deviceClassLabel(row.deviceClass),
    osLabel(row.os),
    conditionLabel(row.condition),
    row.condition === 'new' ? '' : 'refurbished',
    row.seller,
    row.grade ?? '',
    row.year === null ? '' : String(row.year),
  ]
    .join(' ')
    .toLowerCase();
}

/** Every word of the query appears in the row's text. */
export function matchesQuery(row: RankingRow, query: string): boolean {
  const words = query
    .toLowerCase()
    .split(/\s+/)
    .filter(word => word !== '');
  if (words.length === 0) {
    return true;
  }
  const text = searchText(row);
  return words.every(word => text.includes(word));
}

/** Rows ranked under the weighting that pass every filter. */
export function filterRows(
  data: RankingData,
  figures: ReadonlyMap<string, RankedFigures>,
  state: ViewState,
): readonly RankingRow[] {
  const classIndex = (label: string | undefined): number =>
    label === undefined ? -1 : data.modelClasses.indexOf(label);
  const minClass =
    state.minModelClass === null ? -1 : classIndex(state.minModelClass);
  return data.rows.filter(
    row =>
      figures.has(row.id) &&
      matchesQuery(row, state.query) &&
      (state.conditions.length === 0 ||
        state.conditions.includes(row.condition)) &&
      (state.sellers.length === 0 || state.sellers.includes(row.seller)) &&
      (state.formFactor === null || row.formFactor === state.formFactor) &&
      (state.deviceClass === null || row.deviceClass === state.deviceClass) &&
      (state.os === null || row.os === state.os) &&
      (state.chipFamily === null || row.chipFamily === state.chipFamily) &&
      (state.minRamGb === null || row.ramGb >= state.minRamGb) &&
      (state.minSsdGb === null || row.ssdGb >= state.minSsdGb) &&
      (state.maxPriceGbp === null || row.priceGbp <= state.maxPriceGbp) &&
      (minClass < 0 ||
        classIndex(row.figures[data.defaultProfileId]?.modelClass) >=
          minClass) &&
      (state.minMultiCore === null ||
        (row.multiCore ?? 0) >= state.minMultiCore) &&
      (state.minGpu === null || (row.gpuScore ?? 0) >= state.minGpu) &&
      (state.minYear === null || (row.year ?? 0) >= state.minYear) &&
      (!state.priceDropsOnly || rowPriceSummary(data, row).status === 'down'),
  );
}

/** Whether the site holds an earlier snapshot to compare prices with. */
export function hasPriceHistory(data: RankingData): boolean {
  return data.historyDates.length > 1;
}

/** One row's price change and lowest price seen (ADR-0017). */
export function rowPriceSummary(
  data: RankingData,
  row: RankingRow,
): PriceSummary {
  return priceSummary(data.historyDates, decodePriceHistory(row.priceHistory));
}

function sortValue(
  data: RankingData,
  row: RankingRow,
  key: SortKey,
  figures: RankedFigures | undefined,
): number | string | null {
  switch (key) {
    case 'rank':
      return figures?.rank ?? Number.MAX_SAFE_INTEGER;
    case 'model':
      return row.model;
    case 'chip':
      return row.chipLabel;
    case 'ram':
      return row.ramGb;
    case 'ssd':
      return row.ssdGb;
    case 'condition':
      return CONDITIONS.indexOf(row.condition);
    case 'price':
      return row.priceGbp;
    case 'change':
      return rowPriceSummary(data, row).changeGbp;
    case 'multiCore':
      return row.multiCore ?? 0;
    case 'capability':
      return figures?.capabilityScore ?? 0;
    case 'value':
      return figures?.valueScore ?? 0;
  }
}

/**
 * Orders rows by a column. Rows with no value, such as a new listing's
 * price change, go last in either direction. Ties fall back to the rank.
 */
export function sortRows(
  data: RankingData,
  rows: readonly RankingRow[],
  figures: ReadonlyMap<string, RankedFigures>,
  state: Pick<ViewState, 'sort' | 'direction'>,
): readonly RankingRow[] {
  const sign = state.direction === 'asc' ? 1 : -1;
  const rankOf = (row: RankingRow): number =>
    figures.get(row.id)?.rank ?? Number.MAX_SAFE_INTEGER;
  return [...rows].sort((a, b) => {
    const left = sortValue(data, a, state.sort, figures.get(a.id));
    const right = sortValue(data, b, state.sort, figures.get(b.id));
    if (left === null || right === null) {
      const missing = Number(left === null) - Number(right === null);
      return missing !== 0 ? missing : rankOf(a) - rankOf(b);
    }
    const order =
      typeof left === 'string' && typeof right === 'string'
        ? left.localeCompare(right, 'en-GB', {numeric: true})
        : Number(left) - Number(right);
    return order !== 0 ? order * sign : rankOf(a) - rankOf(b);
  });
}

export interface View {
  readonly figures: ReadonlyMap<string, RankedFigures>;
  /** Matching rows, in the chosen sort order. */
  readonly rows: readonly RankingRow[];
  /** The best-ranked matching row, whatever the sort order. */
  readonly best: RankingRow | null;
  /** How many listings are ranked under the weighting. */
  readonly total: number;
}

/** Applies the weighting, the filters and the sort. */
export function buildView(data: RankingData, state: ViewState): View {
  const figures = rankedFigures(data, state.weighting, state.custom);
  const matching = filterRows(data, figures, state);
  const byRank = sortRows(data, matching, figures, {
    sort: 'rank',
    direction: 'asc',
  });
  return {
    figures,
    rows: sortRows(data, matching, figures, state),
    best: byRank[0] ?? null,
    total: figures.size,
  };
}

/** Distinct values offered by the filter controls, from the data itself. */
export function filterOptions(data: RankingData): {
  readonly ram: readonly number[];
  readonly ssd: readonly number[];
  readonly chipFamilies: readonly string[];
  readonly deviceClasses: readonly DeviceClass[];
  readonly oses: readonly OperatingSystem[];
  readonly conditions: readonly Condition[];
  readonly sellers: readonly string[];
  readonly years: readonly number[];
} {
  const numeric = (values: readonly number[]): readonly number[] =>
    [...new Set(values)].sort((a, b) => a - b);
  return {
    ram: numeric(data.rows.map(row => row.ramGb)),
    ssd: numeric(data.rows.map(row => row.ssdGb)),
    chipFamilies: [...new Set(data.rows.map(row => row.chipFamily))].sort(
      (a, b) => a.localeCompare(b, 'en-GB', {numeric: true}),
    ),
    deviceClasses: DEVICE_CLASSES.filter(deviceClass =>
      data.rows.some(row => row.deviceClass === deviceClass),
    ),
    oses: OPERATING_SYSTEMS.filter(os => data.rows.some(row => row.os === os)),
    conditions: CONDITIONS.filter(condition =>
      data.rows.some(row => row.condition === condition),
    ),
    sellers: [...new Set(data.rows.map(row => row.seller))].sort(),
    years: numeric(
      data.rows.flatMap(row => (row.year === null ? [] : [row.year])),
    ),
  };
}
