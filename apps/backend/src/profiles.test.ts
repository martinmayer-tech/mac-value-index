import path from 'node:path';

import {describe, expect, it} from 'vitest';

import {readProfiles, readResults, Repository} from './io/files.js';

// The repository's own profiles and committed results, not a fixture.
const repository = new Repository(
  path.resolve(import.meta.dirname, '../../..'),
);
const LATEST = '2027-01-02';

describe('req-001-homelab-profile: the homelab profile', () => {
  it('AC-1: validates, is not the default, and weights cores, memory, then storage', async () => {
    const profiles = await readProfiles(repository);
    const homelab = profiles.find(profile => profile.id === 'homelab');
    expect(homelab).toBeDefined();
    if (homelab === undefined) return;
    expect(homelab.isDefault).toBe(false);
    expect(profiles.filter(profile => profile.isDefault)).toHaveLength(1);
    const {weights} = homelab;
    expect(weights.multiCore).toBeGreaterThan(weights.memoryHeadroom);
    expect(weights.memoryHeadroom).toBeGreaterThan(weights.usableStorage);
    expect(weights.usableStorage).toBeGreaterThan(weights.singleCore);
    expect(homelab.reservations).toMatchObject({memoryGb: 8, storageGb: 100});
    expect(homelab.floors).toEqual({minRamGb: 16, minSsdGb: 256});
  });

  it('AC-2: the latest results rank every listing that meets its floors', async () => {
    const results = await readResults(repository, LATEST);
    expect(results.profiles.map(result => result.profile.id).sort()).toEqual([
      'cpu-heavy',
      'homelab',
      'memory-heavy',
      'secondary-dev-llm',
    ]);
    const homelab = results.profiles.find(
      result => result.profile.id === 'homelab',
    );
    if (homelab === undefined) throw new Error('no homelab results');
    const listings = new Map(
      results.listings.map(listing => [listing.id, listing]),
    );
    const ranked = homelab.ranking.map(entry => entry.listingId);
    const excluded = homelab.exclusions.map(entry => entry.listingId);
    expect(new Set([...ranked, ...excluded])).toEqual(new Set(listings.keys()));
    for (const id of ranked) {
      const listing = listings.get(id);
      expect(listing?.ramGb).toBeGreaterThanOrEqual(16);
      expect(listing?.ssdGb).toBeGreaterThanOrEqual(256);
    }
    for (const exclusion of homelab.exclusions) {
      const listing = listings.get(exclusion.listingId);
      const belowFloor =
        (listing?.ramGb ?? 0) < 16 || (listing?.ssdGb ?? 0) < 256;
      expect(exclusion.reason.startsWith('below-')).toBe(belowFloor);
    }
  });
});
