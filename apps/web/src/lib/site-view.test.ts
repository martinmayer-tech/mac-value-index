import {resultsSchema} from '@mvi/contracts';
import {describe, expect, it} from 'vitest';

import {MIN_CLASS_LISTINGS, siteView} from './site-view.js';
import {convertedResults, fixtureResults} from './test-fixture.js';

describe('req-001-neutral-hardware-view: one hardware view', () => {
  it('AC-1: copies the chip label for every Mac listing', async () => {
    const results = await fixtureResults();
    expect(results.listings.length).toBeGreaterThan(0);
    for (const listing of results.listings) {
      expect(listing.hardware.label).toBe(listing.chip?.label);
      expect(listing.hardware.cpuCores).toBe(listing.chip?.cpuCores);
    }
  });

  it('AC-2: takes a PC view from its parts', async () => {
    const view = siteView(await convertedResults(MIN_CLASS_LISTINGS));
    const pcs = view.listings.filter(item => item.deviceClass === 'laptop-pc');
    expect(pcs).toHaveLength(MIN_CLASS_LISTINGS);
    expect(pcs[0]?.hardware).toEqual({
      label: 'Intel Core Ultra 7 155H, Intel Arc 8-Cores iGPU',
      family: 'Intel Core Ultra 7 155H',
      cpuCores: null,
      gpuCores: null,
      singleCore: 2377,
      multiCore: 12275,
      metal: null,
      openCl: 30000,
      memoryBandwidthGbPerSec: null,
    });
  });
});

describe('req-002-class-threshold: a new class needs 20 ranked listings', () => {
  it('AC-1: shows a class at 20 ranked listings', async () => {
    const source = await convertedResults(20);
    expect(resultsSchema.safeParse(source).success).toBe(true);
    const view = siteView(source);
    expect(view.hiddenClasses).toEqual([]);
    expect(view.listings).toHaveLength(source.listings.length);
    expect(view.profiles[0]?.conclusion).toEqual(
      source.profiles[0]?.conclusion,
    );
  });

  it('AC-2: hides a class at 19 from every list and keeps ranks', async () => {
    const source = await convertedResults(19);
    const view = siteView(source);
    expect(view.hiddenClasses).toEqual([
      {deviceClass: 'laptop-pc', rankedCount: 19},
    ]);
    const shown = new Set(view.listings.map(listing => listing.id));
    expect(view.listings.every(item => item.deviceClass === 'mac')).toBe(true);
    for (const result of view.profiles) {
      const ids = [
        ...result.ranking.map(entry => entry.listingId),
        ...result.exclusions.map(entry => entry.listingId),
        ...result.top10,
        ...result.paretoFrontier,
        ...result.storageSensitivity.entries.map(entry => entry.listingId),
        ...result.priceBandPicks.flatMap(pick =>
          pick.listingId === null ? [] : [pick.listingId],
        ),
      ];
      expect(ids.every(id => shown.has(id))).toBe(true);
    }
    expect(view.profiles[0]?.ranking[0]?.rank).toBe(20);
    expect(view.stability.stableListingIds.every(id => shown.has(id))).toBe(
      true,
    );
  });

  it('AC-3: replaces a hidden winner with a note', async () => {
    const view = siteView(await convertedResults(19));
    expect(view.profiles[0]?.conclusion).toEqual({
      winnerListingId: null,
      text: 'The best value for this profile is a PC laptop, a class with fewer than 20 ranked listings that the site does not show yet. The downloadable report names it.',
    });
  });

  it('AC-3: gives a hidden band pick to the best shown listing in the band', async () => {
    const source = await convertedResults(19);
    const view = siteView(source);
    const [before] = source.profiles;
    const [after] = view.profiles;
    for (const [index, pick] of (after?.priceBandPicks ?? []).entries()) {
      const original = before?.priceBandPicks[index];
      if (pick.listingId === null) {
        continue;
      }
      const listing = view.listings.find(item => item.id === pick.listingId);
      expect(listing?.priceGbp ?? -1).toBeGreaterThanOrEqual(pick.minGbp);
      if (pick.listingId !== original?.listingId) {
        const first = after?.ranking.find(entry => {
          const price =
            view.listings.find(item => item.id === entry.listingId)?.priceGbp ??
            -1;
          return (
            price >= pick.minGbp &&
            (pick.maxGbp === null || price < pick.maxGbp)
          );
        });
        expect(pick.listingId).toBe(first?.listingId);
      }
    }
  });
});
