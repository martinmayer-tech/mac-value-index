// Access to the validated snapshots from pages and components.

import type {ProfileResult} from '@mvi/contracts';
import {getCollection} from 'astro:content';
import type {CollectionEntry} from 'astro:content';

import type {SiteListing, SiteResults} from './load-results.js';
import {priceSeries} from './price-history.js';
import type {PriceSeries} from './price-history.js';

export type SnapshotEntry = CollectionEntry<'snapshots'>;

/** Every snapshot, newest first. */
export async function getSnapshots(): Promise<readonly SnapshotEntry[]> {
  const entries = await getCollection('snapshots');
  return entries.sort((a, b) => (a.data.date < b.data.date ? 1 : -1));
}

/** The latest snapshot. The build fails when there is none. */
export async function getLatestSnapshot(): Promise<SnapshotEntry> {
  const latest = (await getSnapshots()).find(entry => entry.data.isLatest);
  if (latest === undefined) {
    throw new Error('results/index.json does not mark a latest snapshot.');
  }
  return latest;
}

/** Price history over every snapshot up to and including `entry`. */
export async function priceSeriesUpTo(
  entry: SnapshotEntry,
): Promise<PriceSeries> {
  const snapshots = await getSnapshots();
  return priceSeries(
    snapshots
      .filter(candidate => candidate.data.date <= entry.data.date)
      .map(candidate => ({
        date: candidate.data.date,
        listings: candidate.data.results.listings,
      })),
  );
}

/** The default profile's results. */
export function defaultProfileResult(results: SiteResults): ProfileResult {
  const result = results.profiles.find(
    candidate => candidate.profile.id === results.defaultProfileId,
  );
  if (result === undefined) {
    throw new Error('Default profile missing from results.json.');
  }
  return result;
}

/** Listings by id. */
export function listingLookup(
  results: SiteResults,
): ReadonlyMap<string, SiteListing> {
  return new Map(results.listings.map(listing => [listing.id, listing]));
}

/** Short configuration name, for example "Mac mini M4 Pro 48GB 1TB". */
export function listingName(listing: SiteListing): string {
  const storage =
    listing.ssdGb >= 1000 && listing.ssdGb % 1000 === 0
      ? `${listing.ssdGb / 1000}TB`
      : `${listing.ssdGb}GB`;
  return `${listing.model} ${listing.hardware.family} ${listing.ramGb}GB ${storage}`;
}
