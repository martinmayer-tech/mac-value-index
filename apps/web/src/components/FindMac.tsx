// The Find a Mac island: search, filters, weighting and the ranking table.
//
// Under a published profile it shows the backend's ranking. Under the
// reader's own weighting it re-ranks with the shared @mvi/scoring code
// (see view-state.ts). Filtering and sorting never change a rank.

import type {Condition, FormFactor} from '@mvi/contracts';
import {METRIC_KEYS} from '@mvi/contracts/constants';
import type {JSX} from 'preact';
import {useEffect, useMemo, useState} from 'preact/hooks';

import {compareTable, MAX_COMPARE, toggleCompare} from '../lib/compare.js';
import type {CompareTable} from '../lib/compare.js';
import {
  changeLabel,
  conditionLabel,
  deviceClassLabel,
  formatGbp,
  formatNumber,
  formatStorage,
  llmClassText,
  osLabel,
  savingLabel,
  savingReference,
} from '../lib/format.js';
import {withBase} from '../lib/paths.js';
import {decodePriceHistory} from '../lib/price-history.js';
import {decodeRankingData, METRIC_LABELS} from '../lib/ranking-data.js';
import type {
  RankingData,
  RankingRow,
  RankingWire,
} from '../lib/ranking-data.js';
import {newPriceIndex, savingFor} from '../lib/saving.js';
import {
  buildView,
  CUSTOM,
  decodeViewState,
  defaultViewState,
  encodeViewState,
  filterOptions,
  hasPriceHistory,
  initialDirection,
  MAX_IMPORTANCE,
  rowPriceSummary,
  SORT_KEYS,
  weightsInUse,
} from '../lib/view-state.js';
import type {RankedFigures, SortKey, ViewState} from '../lib/view-state.js';
import {
  parseWatchlist,
  toggleWatch,
  WATCHLIST_KEY,
  watchSummary,
} from '../lib/watchlist.js';

interface Props {
  /** Figures arrive packed, to keep the props small (ADR-0024). */
  readonly wire: RankingWire;
}

interface Column {
  readonly key: SortKey;
  readonly label: string;
  readonly numeric: boolean;
}

const COLUMNS: readonly Column[] = [
  {key: 'rank', label: 'Rank', numeric: true},
  {key: 'model', label: 'Model', numeric: false},
  {key: 'chip', label: 'Chip', numeric: false},
  {key: 'ram', label: 'RAM', numeric: true},
  {key: 'ssd', label: 'SSD', numeric: true},
  {key: 'condition', label: 'Condition', numeric: false},
  {key: 'price', label: 'Price', numeric: true},
  {key: 'change', label: 'Change', numeric: true},
  {key: 'multiCore', label: 'Multi-core', numeric: true},
  {key: 'capability', label: 'Capability', numeric: true},
  {key: 'value', label: 'Value score', numeric: true},
];

/** The columns for this data: Change needs an earlier snapshot. */
function columnsFor(data: RankingData): readonly Column[] {
  return hasPriceHistory(data)
    ? COLUMNS
    : COLUMNS.filter(column => column.key !== 'change');
}

/** Rows shown at first once the page is interactive. */
const PAGE_SIZE = 50;

function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some(key => key === value);
}

function numberOrNull(value: string): number | null {
  const number = Number(value);
  return value.trim() === '' || !Number.isFinite(number) || number <= 0
    ? null
    : number;
}

function sellerText(row: RankingRow): string {
  return row.grade === null ? row.seller : `${row.seller}, ${row.grade}`;
}

function ComparePanel({
  table,
  onRemove,
  onClear,
}: {
  readonly table: CompareTable;
  readonly onRemove: (id: string) => void;
  readonly onClear: () => void;
}): JSX.Element {
  const count = table.columns.length;
  return (
    <section
      class="compare"
      data-testid="compare"
      aria-labelledby="compare-heading"
    >
      <div class="compare-head">
        <h2 id="compare-heading">
          Compare {count} {count === 1 ? 'listing' : 'listings'}
        </h2>
        <button type="button" class="button" onClick={onClear}>
          Clear comparison
        </button>
      </div>
      <div class="compare-scroll">
        <table class="compare-table">
          <thead>
            <tr>
              <th scope="col">
                <span class="visually-hidden">Attribute</span>
              </th>
              {table.columns.map(column => (
                <th key={column.id} scope="col" data-listing-id={column.id}>
                  <a
                    class="compare-model"
                    href={column.sourceUrl}
                    rel="noopener"
                  >
                    {column.model}
                  </a>
                  <a
                    class="compare-page"
                    href={withBase(`listing/${column.id}/`)}
                  >
                    Listing page
                    <span class="visually-hidden"> for {column.model}</span>
                  </a>
                  <span class="cell-note">
                    {column.chipLabel}, {column.ramGb}GB,{' '}
                    {formatStorage(column.ssdGb)}
                  </span>
                  <button
                    type="button"
                    class="button compare-remove"
                    onClick={() => {
                      onRemove(column.id);
                    }}
                  >
                    Remove
                    <span class="visually-hidden"> {column.model}</span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map(row => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                {row.cells.map((cell, index) => (
                  <td key={table.columns[index]?.id ?? index}>
                    {cell.best ? (
                      <strong>
                        {cell.text} <span class="flag">Best</span>
                      </strong>
                    ) : (
                      cell.text
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Detail({
  row,
  figures,
  weights,
  base,
  gpuLabel,
  data,
}: {
  readonly row: RankingRow;
  readonly figures: RankedFigures;
  readonly weights: readonly number[];
  readonly base: RankingRow['figures'][string] | undefined;
  readonly gpuLabel: string;
  readonly data: RankingData;
}): JSX.Element {
  const summary = rowPriceSummary(data, row);
  const saving = savingFor(row, newPriceIndex(data.rows));
  const money = (value: number): string =>
    formatGbp(Math.round(value * 100) / 100);
  return (
    <div class="detail-grid">
      <div>
        <h4>Score components</h4>
        <dl class="facts">
          {METRIC_KEYS.map((key, index) => (
            <>
              <dt>{METRIC_LABELS[key]}</dt>
              <dd>
                {formatNumber(figures.components[index] ?? 0, 1)} of{' '}
                {formatNumber(weights[index] ?? 0)}
              </dd>
            </>
          ))}
          <dt>Capability score</dt>
          <dd>{formatNumber(figures.capabilityScore, 1)} of 100</dd>
        </dl>
      </div>
      <div>
        <h4>Benchmarks and unit costs</h4>
        <dl class="facts">
          <dt>Geekbench 6 single-core</dt>
          <dd>
            {row.singleCore === null
              ? 'Not verified'
              : formatNumber(row.singleCore)}
          </dd>
          <dt>Geekbench 6 {gpuLabel}</dt>
          <dd>
            {row.gpuScore === null
              ? 'Not verified'
              : formatNumber(row.gpuScore)}
          </dd>
          <dt>Memory bandwidth</dt>
          <dd>
            {row.memoryBandwidthGbPerSec === null
              ? 'Not verified'
              : `${formatNumber(row.memoryBandwidthGbPerSec)} GB/s`}
          </dd>
          {base !== undefined && (
            <>
              <dt>Per 1,000 multi-core points</dt>
              <dd>{money(base.gbpPer1000MultiCore)}</dd>
              <dt>Per GB of RAM</dt>
              <dd>{money(base.gbpPerGbRam)}</dd>
            </>
          )}
        </dl>
      </div>
      {hasPriceHistory(data) && (
        <div data-testid="price-history">
          <h4>Price history</h4>
          <dl class="facts">
            {data.historyDates.map((date, index) => {
              const price = decodePriceHistory(row.priceHistory)[index] ?? null;
              return (
                <>
                  <dt>
                    <time datetime={date}>{date}</time>
                  </dt>
                  <dd>{price === null ? 'Not listed' : formatGbp(price)}</dd>
                </>
              );
            })}
            <dt>Lowest seen</dt>
            <dd>
              {formatGbp(summary.lowestPriceGbp)} on{' '}
              <time datetime={summary.lowestDate}>{summary.lowestDate}</time>
            </dd>
          </dl>
        </div>
      )}
      <div>
        <h4>Capacity and source</h4>
        <dl class="facts">
          {base !== undefined && (
            <>
              <dt>Local LLMs</dt>
              <dd>
                {llmClassText(base.modelClass, data.modelClasses[0] ?? '')} (
                {formatNumber(base.memoryHeadroomGb)} GB headroom)
              </dd>
              <dt>Usable storage</dt>
              <dd>{formatNumber(base.usableStorageGb)} GB</dd>
            </>
          )}
          <dt>Released</dt>
          <dd>{row.year ?? 'Not stated'}</dd>
          <dt>Warranty</dt>
          <dd>
            {row.warrantyMonths === null
              ? 'Not stated'
              : `${row.warrantyMonths} months`}
          </dd>
          {saving !== null && (
            <>
              <dt>Against new</dt>
              <dd>
                {savingLabel(saving)}, {savingReference(saving)}
              </dd>
            </>
          )}
          <dt>Source</dt>
          <dd>
            <a href={row.sourceUrl} rel="noopener">
              {row.seller} listing
            </a>
            , retrieved {row.retrievedDate}
          </dd>
          <dt>Price chart and scores</dt>
          <dd>
            <a href={withBase(`listing/${row.id}/`)}>
              Listing page
              <span class="visually-hidden"> for {row.model}</span>
            </a>
          </dd>
        </dl>
      </div>
    </div>
  );
}

function BestMatch({
  row,
  figures,
  weightingName,
}: {
  readonly row: RankingRow | null;
  readonly figures: RankedFigures | undefined;
  readonly weightingName: string;
}): JSX.Element {
  if (row === null || figures === undefined) {
    return (
      <section class="best-match" aria-labelledby="best-match-heading">
        <h2 id="best-match-heading">Best match</h2>
        <p>No listing matches. Try fewer filters or a shorter search.</p>
      </section>
    );
  }
  return (
    <section
      class="best-match"
      aria-labelledby="best-match-heading"
      data-testid="best-match"
      data-listing-id={row.id}
    >
      <h2 id="best-match-heading">Best match</h2>
      <p class="best-match-name">
        <a href={row.sourceUrl} rel="noopener">
          <strong>
            {row.model} {row.chipFamily} {row.ramGb}GB{' '}
            {formatStorage(row.ssdGb)}
          </strong>
        </a>
      </p>
      <p class="best-match-price">{formatGbp(row.priceGbp)}</p>
      <p class="meta">
        {row.chipLabel} · {conditionLabel(row.condition)}, {sellerText(row)}
      </p>
      <p class="meta">
        Ranked {figures.rank} for value under {weightingName}: value score{' '}
        {formatNumber(figures.valueScore, 2)}, capability{' '}
        {formatNumber(figures.capabilityScore, 1)} of 100.
      </p>
    </section>
  );
}

export function FindMac({wire}: Props): JSX.Element {
  const data = useMemo(() => decodeRankingData(wire), [wire]);
  const [state, setState] = useState<ViewState>(() => defaultViewState(data));
  const [hydrated, setHydrated] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  // The watchlist stays in this browser and out of the URL (ADR-0025).
  const [watched, setWatched] = useState<readonly string[]>([]);
  const [watchedOnly, setWatchedOnly] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);
  useEffect(() => {
    try {
      setWatched(parseWatchlist(window.localStorage.getItem(WATCHLIST_KEY)));
    } catch {
      setStorageFailed(true);
    }
  }, []);
  const toggleWatched = (id: string): void => {
    const next = toggleWatch(watched, id);
    setWatched(next);
    try {
      window.localStorage.setItem(WATCHLIST_KEY, JSON.stringify(next));
    } catch {
      setStorageFailed(true);
    }
  };
  const watchedSet = new Set(watched);
  const watch = watchSummary(data, watched);
  const options = useMemo(() => filterOptions(data), [data]);
  const columns = useMemo(() => columnsFor(data), [data]);
  const columnCount = columns.length + 2;
  const view = useMemo(() => buildView(data, state), [data, state]);
  const weights = weightsInUse(data, state);
  const customWeights = weightsInUse(data, {
    weighting: CUSTOM,
    custom: state.custom,
  });
  const isCustom = state.weighting === CUSTOM;
  const weightingName = isCustom
    ? 'your own weighting'
    : (data.profiles.find(profile => profile.id === state.weighting)?.name ??
      state.weighting);

  // Read the shared view from the URL once the island is interactive.
  useEffect(() => {
    setState(decodeViewState(window.location.search, data));
    setHydrated(true);
  }, [data]);

  // Keep the URL in step, so a view can be shared and survives a reload.
  useEffect(() => {
    if (!hydrated) {
      return;
    }
    const query = encodeViewState(state, data);
    const url = `${window.location.pathname}${query === '' ? '' : `?${query}`}${window.location.hash}`;
    window.history.replaceState(null, '', url);
  }, [state, hydrated, data]);

  const update = (changes: Partial<ViewState>): void => {
    setState(current => ({...current, ...changes}));
  };
  const sortBy = (key: SortKey): void => {
    setState(current => ({
      ...current,
      sort: key,
      direction:
        current.sort === key
          ? current.direction === 'asc'
            ? 'desc'
            : 'asc'
          : initialDirection(key),
    }));
  };
  const toggle = <T,>(items: readonly T[], item: T, on: boolean): T[] =>
    on ? [...items, item] : items.filter(existing => existing !== item);
  const toggleExpanded = (id: string): void => {
    setExpanded(current => {
      const next = new Set(current);
      if (!next.delete(id)) {
        next.add(id);
      }
      return next;
    });
  };
  const setImportance = (index: number, value: number): void => {
    setState(current => ({
      ...current,
      custom: current.custom.map((existing, position) =>
        position === index ? value : existing,
      ),
    }));
  };

  const advancedCount =
    [
      state.minSsdGb,
      state.chipFamily,
      state.minMultiCore,
      state.minGpu,
      state.minYear,
    ].filter(value => value !== null).length +
    (state.conditions.length > 0 ? 1 : 0) +
    (state.sellers.length > 0 ? 1 : 0) +
    (state.priceDropsOnly ? 1 : 0);
  const advancedActive = advancedCount > 0;

  const matching =
    watchedOnly && watched.length > 0
      ? view.rows.filter(row => watchedSet.has(row.id))
      : view.rows;
  // Without JavaScript every row is shown; once interactive, the first page.
  const shown = !hydrated || showAll ? matching : matching.slice(0, PAGE_SIZE);

  return (
    <div class="find" data-hydrated={hydrated ? 'true' : 'false'}>
      <fieldset class="find-controls" disabled={!hydrated}>
        <legend class="visually-hidden">Search, weighting and filters</legend>
        <div class="field field-wide">
          <label htmlFor="find-query">Search</label>
          <input
            id="find-query"
            type="search"
            value={state.query}
            placeholder="For example: M2 Max, Mac Studio, 64GB, Hoxton"
            autocomplete="off"
            onInput={event => {
              update({query: event.currentTarget.value});
            }}
          />
        </div>

        <div class="field">
          <label htmlFor="find-weighting">Rank by</label>
          <select
            id="find-weighting"
            value={state.weighting}
            onChange={event => {
              const weighting = event.currentTarget.value;
              setState(current => ({
                ...current,
                weighting,
                // Start custom weights from the profile the reader was on.
                custom:
                  weighting === CUSTOM && current.weighting !== CUSTOM
                    ? weightsInUse(data, current).map(value =>
                        Math.round(value),
                      )
                    : current.custom,
              }));
            }}
          >
            {data.profiles.map(profile => (
              <option key={profile.id} value={profile.id}>
                {profile.name}
              </option>
            ))}
            <option value={CUSTOM}>My own weighting</option>
          </select>
        </div>

        {isCustom && (
          <fieldset class="field field-wide weights" data-testid="weights">
            <legend>What matters to you</legend>
            <p class="meta">
              Set how much each matters. Weights are scaled to add up to 100%,
              and listings are re-ranked in your browser with the same scoring
              code as the published rankings.
            </p>
            {METRIC_KEYS.map((key, index) => (
              <div class="weight" key={key}>
                <label htmlFor={`weight-${key}`}>{METRIC_LABELS[key]}</label>
                <input
                  id={`weight-${key}`}
                  type="range"
                  min="0"
                  max={String(MAX_IMPORTANCE)}
                  step="5"
                  value={String(state.custom[index] ?? 0)}
                  aria-valuetext={`${formatNumber(customWeights[index] ?? 0)}%`}
                  onInput={event => {
                    setImportance(index, Number(event.currentTarget.value));
                  }}
                />
                <output htmlFor={`weight-${key}`}>
                  {formatNumber(customWeights[index] ?? 0)}%
                </output>
              </div>
            ))}
          </fieldset>
        )}

        {options.deviceClasses.length > 1 && (
          <div class="field">
            <label htmlFor="find-device">Device class</label>
            <select
              id="find-device"
              value={state.deviceClass ?? ''}
              onChange={event => {
                const value = event.currentTarget.value;
                update({
                  deviceClass:
                    options.deviceClasses.find(item => item === value) ?? null,
                });
              }}
            >
              <option value="">Any</option>
              {options.deviceClasses.map(item => (
                <option key={item} value={item}>
                  {deviceClassLabel(item)}
                </option>
              ))}
            </select>
          </div>
        )}

        {options.oses.length > 1 && (
          <div class="field">
            <label htmlFor="find-os">Operating system</label>
            <select
              id="find-os"
              value={state.os ?? ''}
              onChange={event => {
                const value = event.currentTarget.value;
                update({os: options.oses.find(item => item === value) ?? null});
              }}
            >
              <option value="">Any</option>
              {options.oses.map(item => (
                <option key={item} value={item}>
                  {osLabel(item)}
                </option>
              ))}
            </select>
          </div>
        )}

        <div class="field">
          <label htmlFor="find-form">Desktop or laptop</label>
          <select
            id="find-form"
            value={state.formFactor ?? ''}
            onChange={event => {
              const value = event.currentTarget.value;
              const formFactor: FormFactor | null =
                value === 'desktop' || value === 'laptop' ? value : null;
              update({formFactor});
            }}
          >
            <option value="">Either</option>
            <option value="desktop">Desktop</option>
            <option value="laptop">Laptop</option>
          </select>
        </div>
        <div class="field">
          <label htmlFor="find-price">Maximum price (£)</label>
          <input
            id="find-price"
            type="number"
            min="0"
            step="100"
            inputMode="numeric"
            value={state.maxPriceGbp === null ? '' : String(state.maxPriceGbp)}
            onInput={event => {
              update({maxPriceGbp: numberOrNull(event.currentTarget.value)});
            }}
          />
        </div>
        <div class="field">
          <label htmlFor="find-ram">Minimum RAM</label>
          <select
            id="find-ram"
            value={state.minRamGb === null ? '' : String(state.minRamGb)}
            onChange={event => {
              update({minRamGb: numberOrNull(event.currentTarget.value)});
            }}
          >
            <option value="">Any</option>
            {options.ram.map(ram => (
              <option key={ram} value={String(ram)}>
                {ram}GB or more
              </option>
            ))}
          </select>
        </div>
        <div class="field">
          <label htmlFor="find-class">Must run local LLMs up to</label>
          <select
            id="find-class"
            value={state.minModelClass ?? ''}
            onChange={event => {
              const value = event.currentTarget.value;
              update({minModelClass: value === '' ? null : value});
            }}
          >
            <option value="">Any size</option>
            {data.modelClasses.slice(1).map(label => (
              <option key={label} value={label}>
                {label} or larger
              </option>
            ))}
          </select>
        </div>
        <details class="more-filters field-wide" open={advancedActive}>
          <summary>
            More filters
            {advancedCount > 0 ? ` (${advancedCount} active)` : ''}
          </summary>
          <div class="more-filters-grid">
            <div class="field">
              <label htmlFor="find-ssd">Minimum SSD</label>
              <select
                id="find-ssd"
                value={state.minSsdGb === null ? '' : String(state.minSsdGb)}
                onChange={event => {
                  update({minSsdGb: numberOrNull(event.currentTarget.value)});
                }}
              >
                <option value="">Any</option>
                {options.ssd.map(ssd => (
                  <option key={ssd} value={String(ssd)}>
                    {formatStorage(ssd)} or more
                  </option>
                ))}
              </select>
            </div>

            <div class="field">
              <label htmlFor="find-chip">Chip family</label>
              <select
                id="find-chip"
                value={state.chipFamily ?? ''}
                onChange={event => {
                  const value = event.currentTarget.value;
                  update({chipFamily: value === '' ? null : value});
                }}
              >
                <option value="">Any chip</option>
                {options.chipFamilies.map(family => (
                  <option key={family} value={family}>
                    {family}
                  </option>
                ))}
              </select>
            </div>
            <div class="field">
              <label htmlFor="find-mc">Minimum multi-core score</label>
              <input
                id="find-mc"
                type="number"
                min="0"
                step="1000"
                inputMode="numeric"
                value={
                  state.minMultiCore === null ? '' : String(state.minMultiCore)
                }
                onInput={event => {
                  update({
                    minMultiCore: numberOrNull(event.currentTarget.value),
                  });
                }}
              />
            </div>
            <div class="field">
              <label htmlFor="find-gpu">
                Minimum GPU ({data.gpuLabel}) score
              </label>
              <input
                id="find-gpu"
                type="number"
                min="0"
                step="10000"
                inputMode="numeric"
                value={state.minGpu === null ? '' : String(state.minGpu)}
                onInput={event => {
                  update({minGpu: numberOrNull(event.currentTarget.value)});
                }}
              />
            </div>
            <div class="field">
              <label htmlFor="find-year">Released in or after</label>
              <select
                id="find-year"
                value={state.minYear === null ? '' : String(state.minYear)}
                onChange={event => {
                  update({minYear: numberOrNull(event.currentTarget.value)});
                }}
              >
                <option value="">Any year</option>
                {options.years.map(year => (
                  <option key={year} value={String(year)}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
            {hasPriceHistory(data) && (
              <div class="field">
                <label class="check">
                  <input
                    type="checkbox"
                    id="find-drops"
                    checked={state.priceDropsOnly}
                    onChange={event => {
                      update({priceDropsOnly: event.currentTarget.checked});
                    }}
                  />
                  Price drops only
                </label>
              </div>
            )}
            <fieldset class="field">
              <legend>Condition</legend>
              <div class="checks">
                {options.conditions.map((condition: Condition) => (
                  <label key={condition}>
                    <input
                      type="checkbox"
                      name="condition"
                      value={condition}
                      checked={state.conditions.includes(condition)}
                      onChange={event => {
                        update({
                          conditions: toggle(
                            state.conditions,
                            condition,
                            event.currentTarget.checked,
                          ),
                        });
                      }}
                    />
                    {conditionLabel(condition)}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset class="field">
              <legend>Seller</legend>
              <div class="checks">
                {options.sellers.map(seller => (
                  <label key={seller}>
                    <input
                      type="checkbox"
                      name="seller"
                      value={seller}
                      checked={state.sellers.includes(seller)}
                      onChange={event => {
                        update({
                          sellers: toggle(
                            state.sellers,
                            seller,
                            event.currentTarget.checked,
                          ),
                        });
                      }}
                    />
                    {seller}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </details>
        <div class="field field-actions">
          <button
            type="button"
            class="button"
            onClick={() => {
              setState(defaultViewState(data));
              setShowAll(false);
            }}
          >
            Reset
          </button>
        </div>
      </fieldset>
      <noscript>
        <p class="meta">
          Search, filters and custom weighting need JavaScript. The full ranking
          for the default profile is shown below.
        </p>
      </noscript>

      <BestMatch
        row={view.best}
        figures={
          view.best === null ? undefined : view.figures.get(view.best.id)
        }
        weightingName={weightingName}
      />

      <div class="cards-sort">
        <div class="field">
          <label htmlFor="find-sort">Sort by</label>
          <select
            id="find-sort"
            disabled={!hydrated}
            value={state.sort}
            onChange={event => {
              const value = event.currentTarget.value;
              if (isSortKey(value)) {
                update({sort: value, direction: initialDirection(value)});
              }
            }}
          >
            {columns.map(column => (
              <option key={column.key} value={column.key}>
                {column.label}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          class="button"
          disabled={!hydrated}
          onClick={() => {
            update({direction: state.direction === 'asc' ? 'desc' : 'asc'});
          }}
        >
          {state.direction === 'asc' ? 'Ascending' : 'Descending'}
        </button>
      </div>

      {state.compare.length > 0 && (
        <ComparePanel
          table={compareTable(
            data,
            view.figures,
            isCustom ? data.defaultProfileId : state.weighting,
            state.compare,
          )}
          onRemove={id => {
            update({compare: toggleCompare(state.compare, id)});
          }}
          onClear={() => {
            update({compare: []});
          }}
        />
      )}

      {hydrated && (watched.length > 0 || storageFailed) && (
        <div class="watch-bar">
          {watched.length > 0 && (
            <p data-testid="watch-status">
              {watch.listed} watched{' '}
              {watch.listed === 1 ? 'listing' : 'listings'}
              {hasPriceHistory(data) && `, ${watch.drops} with a price drop`}
              {watch.listed < watched.length &&
                `. ${watched.length - watch.listed} no longer listed`}
              .
            </p>
          )}
          {watched.length > 0 && (
            <label class="check">
              <input
                type="checkbox"
                id="find-watched"
                checked={watchedOnly}
                onChange={event => {
                  setWatchedOnly(event.currentTarget.checked);
                }}
              />
              Watched only
            </label>
          )}
          {storageFailed && (
            <p>
              This browser does not let the site save the watchlist, so it lasts
              for this visit only.
            </p>
          )}
        </div>
      )}
      <p class="ranking-status" role="status" aria-live="polite">
        {matching.length} of {view.total} listings match, ranked by{' '}
        <strong>{weightingName}</strong>. Rank is always among all {view.total}{' '}
        listings, even when filtered.
        {isCustom &&
          ' Custom ranks are calculated in your browser; the published rankings are unchanged.'}
      </p>

      <table class="ranking-table">
        <caption class="visually-hidden">
          Listings ranked by {weightingName}, sorted by {state.sort},{' '}
          {state.direction === 'asc' ? 'ascending' : 'descending'}
        </caption>
        <thead>
          <tr>
            {columns.map(column => (
              <th
                key={column.key}
                scope="col"
                class={column.numeric ? 'num' : undefined}
                aria-sort={
                  state.sort === column.key
                    ? state.direction === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                }
              >
                <button
                  type="button"
                  class="sort-button"
                  disabled={!hydrated}
                  onClick={() => {
                    sortBy(column.key);
                  }}
                >
                  {column.label}
                  <span class="sort-indicator" aria-hidden="true">
                    {state.sort === column.key
                      ? state.direction === 'asc'
                        ? '▲'
                        : '▼'
                      : ''}
                  </span>
                </button>
              </th>
            ))}
            <th scope="col">Notes</th>
            <th scope="col">
              <span class="visually-hidden">Details</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {shown.length === 0 ? (
            <tr>
              <td colSpan={columnCount}>No listing matches.</td>
            </tr>
          ) : null}
          {shown.map(row => {
            const figures = view.figures.get(row.id);
            if (figures === undefined) {
              return null;
            }
            const base = row.figures[data.defaultProfileId];
            const pareto =
              !isCustom && row.figures[state.weighting]?.pareto === true;
            const open = expanded.has(row.id);
            const summary = rowPriceSummary(data, row);
            const inCompare = state.compare.includes(row.id);
            const detailId = `detail-${row.id}`;
            return (
              <>
                <tr key={row.id} class="row" data-listing-id={row.id}>
                  <td class="num" data-label="Rank">
                    {figures.rank}
                  </td>
                  <th scope="row" data-label="Model">
                    <a href={row.sourceUrl} rel="noopener">
                      {row.model}
                    </a>
                  </th>
                  <td data-label="Chip">{row.chipLabel}</td>
                  <td class="num" data-label="RAM">
                    {row.ramGb}GB
                  </td>
                  <td class="num" data-label="SSD">
                    {formatStorage(row.ssdGb)}
                  </td>
                  <td data-label="Condition">
                    {conditionLabel(row.condition)}
                    <span class="cell-note">{sellerText(row)}</span>
                  </td>
                  <td class="num" data-label="Price">
                    {formatGbp(row.priceGbp)}
                  </td>
                  {hasPriceHistory(data) && (
                    <td
                      class={`num change change-${summary.status}`}
                      data-label="Change"
                    >
                      {changeLabel(summary)}
                    </td>
                  )}
                  <td class="num" data-label="Multi-core">
                    {row.multiCore === null ? '' : formatNumber(row.multiCore)}
                  </td>
                  <td class="num" data-label="Capability">
                    {formatNumber(figures.capabilityScore, 1)}
                  </td>
                  <td class="num" data-label="Value score">
                    {formatNumber(figures.valueScore, 2)}
                  </td>
                  <td data-label="Notes">
                    {summary.isLowest ? (
                      <span class="flag flag-lowest">Lowest seen</span>
                    ) : null}{' '}
                    {pareto ? <span class="flag">Pareto</span> : null}{' '}
                    {row.stable ? <span class="flag">Stable</span> : null}{' '}
                    {row.agent ? (
                      <span class="flag">Agent-collected</span>
                    ) : null}
                  </td>
                  <td data-label="Details">
                    {/* Both controls need the island, so the server
                        leaves them out (ADR-0025). */}
                    {hydrated && (
                      <>
                        <label class="compare-check">
                          <input
                            type="checkbox"
                            checked={inCompare}
                            disabled={
                              !inCompare && state.compare.length >= MAX_COMPARE
                            }
                            onChange={() => {
                              update({
                                compare: toggleCompare(state.compare, row.id),
                              });
                            }}
                          />
                          Compare
                          <span class="visually-hidden">
                            {' '}
                            rank {figures.rank}, {row.model}
                          </span>
                        </label>
                        <button
                          type="button"
                          class="watch-toggle"
                          aria-pressed={watchedSet.has(row.id)}
                          onClick={() => {
                            toggleWatched(row.id);
                          }}
                        >
                          Watch
                          <span class="visually-hidden">
                            {' '}
                            rank {figures.rank}, {row.model}
                          </span>
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      class="button expand-button"
                      disabled={!hydrated}
                      aria-expanded={open}
                      aria-controls={detailId}
                      onClick={() => {
                        toggleExpanded(row.id);
                      }}
                    >
                      {open ? 'Hide' : 'Details'}
                      <span class="visually-hidden">
                        {' '}
                        for rank {figures.rank}, {row.model}
                      </span>
                    </button>
                  </td>
                </tr>
                {open ? (
                  <tr key={detailId} class="detail" id={detailId}>
                    <td colSpan={columnCount}>
                      <Detail
                        row={row}
                        figures={figures}
                        weights={weights}
                        base={base}
                        gpuLabel={data.gpuLabel}
                        data={data}
                      />
                    </td>
                  </tr>
                ) : null}
              </>
            );
          })}
        </tbody>
      </table>
      {hydrated && !showAll && matching.length > PAGE_SIZE && (
        <p>
          <button
            type="button"
            class="button"
            onClick={() => {
              setShowAll(true);
            }}
          >
            Show all {matching.length} matches
          </button>
        </p>
      )}
    </div>
  );
}
