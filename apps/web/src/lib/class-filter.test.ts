import {describe, expect, it} from 'vitest';

import {buildRankingData} from './ranking-data.js';
import {fixtureResults, mixedResults} from './test-fixture.js';
import {
  CUSTOM,
  decodeViewState,
  defaultViewState,
  encodeViewState,
  filterOptions,
  filterRows,
  rankedFigures,
} from './view-state.js';
import type {ViewState} from './view-state.js';

describe('req-003-class-os-filter: device class and OS filters', () => {
  it('AC-1: keeps only matching rows, with their published ranks', async () => {
    const data = buildRankingData(await mixedResults());
    const base = defaultViewState(data);
    const options = filterOptions(data);
    expect(options.deviceClasses).toEqual(['mac', 'laptop-pc']);
    expect(options.oses).toEqual(['macos', 'windows', 'linux']);
    const published = rankedFigures(data, data.defaultProfileId, []);
    const pcs = filterRows(data, published, {
      ...base,
      deviceClass: 'laptop-pc',
    });
    expect(pcs.length).toBeGreaterThan(0);
    expect(pcs.every(row => row.deviceClass === 'laptop-pc')).toBe(true);
    const linux = filterRows(data, published, {...base, os: 'linux'});
    expect(linux.length).toBeGreaterThan(0);
    expect(linux.every(row => row.os === 'linux')).toBe(true);
    for (const row of pcs) {
      expect(published.get(row.id)?.rank).toBe(
        row.figures[data.defaultProfileId]?.rank,
      );
    }
  });

  it('AC-2: keeps both filters in the URL', async () => {
    const data = buildRankingData(await mixedResults());
    const state: ViewState = {
      ...defaultViewState(data),
      deviceClass: 'laptop-pc',
      os: 'windows',
    };
    const query = encodeViewState(state, data);
    expect(query).toContain('class=laptop-pc');
    expect(query).toContain('os=windows');
    expect(decodeViewState(query, data)).toEqual(state);
    expect(decodeViewState('class=phone&os=beos', data)).toEqual(
      defaultViewState(data),
    );
  });

  it('AC-3: offers no class or OS select for a Mac-only snapshot', async () => {
    const options = filterOptions(buildRankingData(await fixtureResults()));
    expect(options.deviceClasses).toEqual(['mac']);
    expect(options.oses).toEqual(['macos']);
  });
});

describe('req-004-pc-custom-scoring: PCs under custom weights', () => {
  it('AC-1: reproduces every published rank, PC rows included', async () => {
    const data = buildRankingData(await mixedResults());
    const pcIds = new Set(
      data.rows
        .filter(row => row.deviceClass === 'laptop-pc')
        .map(row => row.id),
    );
    for (const profile of data.profiles) {
      const published = rankedFigures(data, profile.id, []);
      const custom = rankedFigures(data, CUSTOM, profile.weights);
      expect(custom.size).toBe(published.size);
      expect([...custom.keys()].filter(id => pcIds.has(id)).length).toBe(22);
      for (const [id, figures] of published) {
        expect(custom.get(id)?.rank).toBe(figures.rank);
        expect(custom.get(id)?.valueScore).toBeCloseTo(figures.valueScore, 3);
      }
    }
  });
});
