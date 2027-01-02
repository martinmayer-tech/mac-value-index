// Loads the committed site fixture for unit tests.

import path from 'node:path';

import type {Results} from '@mvi/contracts';

import {loadSnapshots} from './load-results.js';
import type {SiteResults} from './load-results.js';
import {priceSeries} from './price-history.js';
import type {PriceSeries} from './price-history.js';

export const FIXTURE_RESULTS_DIR = path.join(
  import.meta.dirname,
  '..',
  '..',
  'test',
  'fixtures',
  'site',
  'results',
);

/** A backend-scored snapshot with 40 Macs and 22 PC laptops. */
export const MIXED_RESULTS_DIR = path.join(
  import.meta.dirname,
  '..',
  '..',
  'test',
  'fixtures',
  'site-mixed',
  'results',
);

/** The mixed fixture's results in the site's view. */
export async function mixedResults(): Promise<SiteResults> {
  const [latest] = await loadSnapshots(MIXED_RESULTS_DIR);
  if (latest === undefined) {
    throw new Error('The mixed fixture has no snapshots.');
  }
  return latest.results;
}

/** The latest snapshot's results from the fixture. */
export async function fixtureResults(): Promise<SiteResults> {
  const [latest] = await loadSnapshots(FIXTURE_RESULTS_DIR);
  if (latest === undefined) {
    throw new Error('The site fixture has no snapshots.');
  }
  return latest.results;
}

/** The earlier fixture snapshot's results. */
export async function fixturePreviousResults(): Promise<SiteResults> {
  const [, previous] = await loadSnapshots(FIXTURE_RESULTS_DIR);
  if (previous === undefined) {
    throw new Error('The site fixture has no earlier snapshot.');
  }
  return previous.results;
}

/** Price history across both fixture snapshots. */
export async function fixtureHistory(): Promise<PriceSeries> {
  const snapshots = await loadSnapshots(FIXTURE_RESULTS_DIR);
  return priceSeries(
    snapshots.map(snapshot => ({
      date: snapshot.date,
      listings: snapshot.results.listings,
    })),
  );
}

/**
 * The latest fixture results with the first `count` listings of the default
 * ranking turned into Windows PC laptops. Scores stay as published, so this
 * checks the site view, not the scoring.
 */
export async function convertedResults(count: number): Promise<Results> {
  const [latest] = await loadSnapshots(FIXTURE_RESULTS_DIR);
  if (latest === undefined) {
    throw new Error('The site fixture has no snapshots.');
  }
  const {source} = latest;
  const ranking =
    source.profiles.find(
      result => result.profile.id === source.defaultProfileId,
    )?.ranking ?? [];
  const ids = new Set(ranking.slice(0, count).map(entry => entry.listingId));
  return {
    ...source,
    listings: source.listings.map(listing =>
      ids.has(listing.id)
        ? {
            ...listing,
            deviceClass: 'laptop-pc',
            os: 'windows',
            chipId: null,
            cpuId: 'intel-core-ultra-7-155h',
            gpuId: 'intel-arc-8-cores-igpu',
            chip: null,
            parts: {
              cpu: {
                id: 'intel-core-ultra-7-155h',
                name: 'Intel Core Ultra 7 155H',
                singleCore: 2377,
                multiCore: 12275,
              },
              gpu: {
                id: 'intel-arc-8-cores-igpu',
                name: 'Intel Arc 8-Cores iGPU',
                openCl: 30000,
              },
              label: 'Intel Core Ultra 7 155H, Intel Arc 8-Cores iGPU',
            },
          }
        : listing,
    ),
  };
}
