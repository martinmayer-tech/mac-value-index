import {beforeAll, describe, expect, it} from 'vitest';

import {buildRankingData, METRIC_LABELS} from './ranking-data.js';
import type {RankingData, RankingRow} from './ranking-data.js';
import {fixtureResults} from './test-fixture.js';
import {
  buildView,
  CUSTOM,
  decodeViewState,
  defaultViewState,
  encodeViewState,
  filterOptions,
  filterRows,
  initialDirection,
  matchesQuery,
  normalisedWeights,
  rankedFigures,
  searchText,
  sortRows,
  weightsInUse,
} from './view-state.js';
import type {ViewState} from './view-state.js';

let data: RankingData;
let base: ViewState;

beforeAll(async () => {
  data = buildRankingData(await fixtureResults());
  base = defaultViewState(data);
});

function view(changes: Partial<ViewState>) {
  return buildView(data, {...base, ...changes});
}

function row(predicate: (candidate: RankingRow) => boolean): RankingRow {
  const found = data.rows.find(predicate);
  if (found === undefined) {
    throw new Error('no matching row in the fixture');
  }
  return found;
}

describe('buildRankingData', () => {
  it('copies the backend figures and the inputs custom ranking needs', async () => {
    const results = await fixtureResults();
    const [result] = results.profiles;
    const first = result?.ranking[0];
    const top = row(candidate => candidate.id === first?.listingId);
    expect(top.figures[results.defaultProfileId]?.rank).toBe(1);
    expect(top.figures[results.defaultProfileId]?.valueScore).toBeCloseTo(
      first?.valueScore ?? 0,
      4,
    );
    const listing = results.listings.find(item => item.id === top.id);
    expect(top).toMatchObject({
      year: listing?.year,
      singleCore: listing?.hardware.singleCore,
      gpuScore:
        results.gpuBenchmark === 'opencl'
          ? listing?.hardware.openCl
          : listing?.hardware.metal,
      memoryBandwidthGbPerSec: listing?.hardware.memoryBandwidthGbPerSec,
    });
    expect(Object.keys(METRIC_LABELS)).toHaveLength(5);
  });

  it('lists model classes smallest first and the GPU split', () => {
    expect(data.modelClasses).toEqual([
      'below 7B',
      '7B',
      '14B',
      '32B',
      '70B',
      '120B+',
    ]);
    expect(data.gpuSplit).toEqual({metal: 50, memoryBandwidth: 50});
    expect(data.profiles.map(profile => profile.id)).toEqual([
      'secondary-dev-llm',
      'cpu-heavy',
      'memory-heavy',
    ]);
  });
});

describe('custom weighting', () => {
  it('reproduces every published ranking exactly from its weights', () => {
    for (const profile of data.profiles) {
      const published = rankedFigures(data, profile.id, []);
      const custom = rankedFigures(data, CUSTOM, profile.weights);
      expect(custom.size).toBe(published.size);
      for (const [id, figures] of published) {
        const mine = custom.get(id);
        expect(mine?.rank).toBe(figures.rank);
        expect(mine?.valueScore).toBeCloseTo(figures.valueScore, 3);
        expect(mine?.capabilityScore).toBeCloseTo(figures.capabilityScore, 3);
      }
    }
  });

  it('scales importance to weights that sum to 100', () => {
    expect(normalisedWeights([1, 1, 2, 0, 0])).toEqual([25, 25, 50, 0, 0]);
    expect(normalisedWeights([0, 0, 0, 0, 0])).toEqual([0, 0, 0, 0, 0]);
    expect(
      weightsInUse(data, {weighting: CUSTOM, custom: [10, 0, 0, 0, 0]}),
    ).toEqual([100, 0, 0, 0, 0]);
    expect(weightsInUse(data, base)).toEqual([30, 35, 15, 10, 10]);
  });

  it('re-ranks by what the reader cares about', () => {
    const gpuOnly = rankedFigures(data, CUSTOM, [0, 0, 100, 0, 0]);
    const ranked = [...gpuOnly.entries()].sort((a, b) => a[1].rank - b[1].rank);
    const best = row(candidate => candidate.id === ranked[0]?.[0]);
    // With only GPU and bandwidth weighted, every listing's capability is
    // that one component, and the components are reported in order.
    expect(gpuOnly.get(best.id)?.components[2]).toBeCloseTo(
      gpuOnly.get(best.id)?.capabilityScore ?? -1,
      6,
    );
    expect(gpuOnly.get(best.id)?.components[0]).toBe(0);
    expect(ranked.map(entry => entry[1].rank)).toEqual(
      ranked.map((_entry, index) => index + 1),
    );
  });
});

describe('search', () => {
  it('matches every word against model, chip, memory, condition and seller', () => {
    const mini = row(candidate => candidate.model === 'Mac mini');
    expect(searchText(mini)).toContain('mac mini');
    expect(matchesQuery(mini, 'MAC   mini')).toBe(true);
    expect(matchesQuery(mini, `${mini.ramGb}gb mini`)).toBe(true);
    expect(matchesQuery(mini, 'mini studio')).toBe(false);
    expect(matchesQuery(mini, '')).toBe(true);
    const refurbished = row(candidate => candidate.condition !== 'new');
    expect(matchesQuery(refurbished, 'refurbished')).toBe(true);
  });

  it('narrows the view without changing ranks', () => {
    const all = view({});
    const minis = view({query: 'mac mini'});
    expect(minis.rows.length).toBeGreaterThan(0);
    expect(minis.rows.length).toBeLessThan(all.rows.length);
    for (const match of minis.rows) {
      expect(match.model).toBe('Mac mini');
      expect(minis.figures.get(match.id)?.rank).toBe(
        all.figures.get(match.id)?.rank,
      );
    }
  });
});

describe('filters', () => {
  it('filters by condition, seller, form factor, memory, storage, price and chip', () => {
    const [seller] = filterOptions(data).sellers;
    const rows = filterRows(data, rankedFigures(data, base.weighting, []), {
      ...base,
      sellers: seller === undefined ? [] : [seller],
      formFactor: 'desktop',
      minRamGb: 24,
      minSsdGb: 1000,
      maxPriceGbp: 3000,
      chipFamily: 'M6',
    });
    expect(rows.length).toBeGreaterThan(0);
    for (const match of rows) {
      expect(match.seller).toBe(seller);
      expect(match.formFactor).toBe('desktop');
      expect(match.ramGb).toBeGreaterThanOrEqual(24);
      expect(match.ssdGb).toBeGreaterThanOrEqual(1000);
      expect(match.priceGbp).toBeLessThanOrEqual(3000);
      expect(match.chipFamily).toBe('M6');
    }
    expect(
      view({conditions: ['apple-refurbished']}).rows.every(
        match => match.condition === 'apple-refurbished',
      ),
    ).toBe(true);
  });

  it('filters by the local LLMs a Mac must run', () => {
    const rows = view({minModelClass: '32B'}).rows;
    expect(rows.length).toBeGreaterThan(0);
    for (const match of rows) {
      const modelClass = match.figures[data.defaultProfileId]?.modelClass ?? '';
      expect(data.modelClasses.indexOf(modelClass)).toBeGreaterThanOrEqual(
        data.modelClasses.indexOf('32B'),
      );
    }
    expect(view({minModelClass: '14B'}).rows.length).toBeGreaterThanOrEqual(
      rows.length,
    );
  });

  it('filters by benchmark scores and release year', () => {
    const fast = view({
      minMultiCore: 20000,
      minGpu: 90000,
      minYear: 2024,
    }).rows;
    expect(fast.length).toBeGreaterThan(0);
    for (const match of fast) {
      expect(match.multiCore).toBeGreaterThanOrEqual(20000);
      expect(match.gpuScore).toBeGreaterThanOrEqual(90000);
      expect(match.year).toBeGreaterThanOrEqual(2024);
    }
    expect(view({minMultiCore: 999_999}).rows).toEqual([]);
    expect(view({minMultiCore: 999_999}).best).toBeNull();
  });

  it('offers filter values found in the data', () => {
    const options = filterOptions(data);
    expect(options.ram).toEqual([...options.ram].sort((a, b) => a - b));
    expect(options.sellers).toEqual([...options.sellers].sort());
    expect(options.years.every(year => year >= 2020)).toBe(true);
    expect(options.conditions).toEqual(['new', 'apple-refurbished']);
    expect(options.chipFamilies).toContain('M6');
  });
});

describe('sorting and the best match', () => {
  it('sorts by every column without losing rows', () => {
    const figures = rankedFigures(data, base.weighting, []);
    for (const sort of [
      'rank',
      'model',
      'chip',
      'ram',
      'ssd',
      'condition',
      'price',
      'multiCore',
      'capability',
      'value',
    ] as const) {
      expect(
        sortRows(data, data.rows, figures, {sort, direction: 'asc'}),
      ).toHaveLength(data.rows.length);
    }
    const byPrice = sortRows(data, data.rows, figures, {
      sort: 'price',
      direction: 'desc',
    });
    expect(byPrice[0]?.priceGbp).toBe(
      Math.max(...data.rows.map(r => r.priceGbp)),
    );
  });

  it('picks the best-ranked match whatever the sort order', () => {
    const sorted = view({
      sort: 'price',
      direction: 'desc',
      formFactor: 'laptop',
    });
    const ranks = sorted.rows.map(
      match => sorted.figures.get(match.id)?.rank ?? 0,
    );
    expect(sorted.figures.get(sorted.best?.id ?? '')?.rank).toBe(
      Math.min(...ranks),
    );
    expect(sorted.total).toBe(data.rows.length);
  });

  it('chooses a sensible first direction per column', () => {
    expect(initialDirection('price')).toBe('asc');
    expect(initialDirection('value')).toBe('desc');
    expect(initialDirection('capability')).toBe('desc');
    expect(initialDirection('multiCore')).toBe('desc');
  });

  it('skips rows not ranked under a published profile', () => {
    const [first] = data.rows;
    if (first === undefined) {
      throw new Error('no rows');
    }
    const unranked: RankingRow = {...first, id: 'unranked', figures: {}};
    const figures = rankedFigures(
      {...data, rows: [unranked, first]},
      base.weighting,
      [],
    );
    expect(figures.has('unranked')).toBe(false);
    const custom = rankedFigures(
      {...data, rows: [unranked, first]},
      CUSTOM,
      [1, 1, 1, 1, 1],
    );
    expect(custom.has('unranked')).toBe(false);
    expect(custom.get(first.id)?.rank).toBe(1);
  });
});

describe('URL query string', () => {
  it('encodes the default view as an empty string', () => {
    expect(encodeViewState(base, data)).toBe('');
    expect(decodeViewState('', data)).toEqual(base);
  });

  it('round-trips a full view, custom weights included', () => {
    const [seller] = filterOptions(data).sellers;
    const state: ViewState = {
      ...base,
      weighting: CUSTOM,
      custom: [10, 20, 60, 5, 5],
      query: 'mac mini',
      conditions: ['new', 'apple-refurbished'],
      sellers: seller === undefined ? [] : [seller],
      formFactor: 'desktop',
      chipFamily: 'M6',
      minRamGb: 24,
      minSsdGb: 1000,
      maxPriceGbp: 2500,
      minModelClass: '14B',
      minMultiCore: 15000,
      minGpu: 80000,
      minYear: 2025,
      sort: 'price',
      direction: 'desc',
    };
    const query = encodeViewState(state, data);
    expect(query).toContain('profile=custom&w=10%2C20%2C60%2C5%2C5&q=mac+mini');
    expect(query).toContain('cls=14B&mc=15000&gpu=80000&year=2025');
    expect(decodeViewState(`?${query}`, data)).toEqual(state);
  });

  it('ignores anything invalid', () => {
    expect(
      decodeViewState(
        '?profile=nope&condition=used,new&seller=Nobody&form=tablet&ram=-4&ssd=abc&price=&chip=M99&cls=9000B&mc=x&gpu=-1&year=&sort=colour&dir=sideways&w=1,2,3',
        data,
      ),
    ).toEqual({...base, conditions: ['new']});
    expect(decodeViewState('?profile=custom&w=0,0,0,0,0', data).custom).toEqual(
      base.custom,
    );
    expect(
      decodeViewState('?profile=custom&w=1,2,3,4,500', data).custom,
    ).toEqual(base.custom);
  });

  it('keeps custom weights out of the URL unless custom weighting is chosen', () => {
    expect(encodeViewState({...base, custom: [1, 2, 3, 4, 5]}, data)).toBe('');
    expect(encodeViewState({...base, weighting: 'cpu-heavy'}, data)).toBe(
      'profile=cpu-heavy',
    );
    expect(decodeViewState('sort=value', data)).toMatchObject({
      sort: 'value',
      direction: 'desc',
    });
  });
});

describe('req-004-site-gpu-labels: GPU API on the site', () => {
  it('AC-2: keeps Metal figures and labels for an older snapshot', async () => {
    const results = await fixtureResults();
    expect(results.gpuBenchmark).toBe('metal');
    const older = buildRankingData(results);
    expect(older.gpuLabel).toBe('Metal');
    const listing = results.listings.find(
      item => item.id === older.rows[0]?.id,
    );
    expect(older.rows[0]?.gpuScore).toBe(listing?.hardware.metal);
  });

  it('AC-1: takes OpenCL figures and labels for an OpenCL snapshot', async () => {
    const results = await fixtureResults();
    const opencl = buildRankingData({
      ...results,
      gpuBenchmark: 'opencl',
      listings: results.listings.map(listing => ({
        ...listing,
        hardware: {...listing.hardware, openCl: 12345},
      })),
    });
    expect(opencl.gpuLabel).toBe('OpenCL');
    expect(opencl.rows.every(row => row.gpuScore === 12345)).toBe(true);
  });
});
