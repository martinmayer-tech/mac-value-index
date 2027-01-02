import {beforeAll, describe, expect, it} from 'vitest';

import type {SiteResults} from './load-results.js';
import {feedEntries} from './price-feed.js';
import type {FeedEntry} from './price-feed.js';
import {buildRankingData} from './ranking-data.js';
import type {RankingData} from './ranking-data.js';
import {
  fixtureHistory,
  fixturePreviousResults,
  fixtureResults,
} from './test-fixture.js';

let data: RankingData;
let previous: SiteResults;
let entries: readonly FeedEntry[];

beforeAll(async () => {
  data = buildRankingData(await fixtureResults(), await fixtureHistory());
  previous = await fixturePreviousResults();
  entries = feedEntries(data, previous);
});

const topTen = (results: SiteResults, profileId: string): Set<string> =>
  new Set(
    (
      results.profiles.find(result => result.profileId === profileId)
        ?.ranking ?? []
    )
      .filter(entry => entry.rank <= 10)
      .map(entry => entry.listingId),
  );

describe('req-001-feed-entries: drops and picks', () => {
  it('AC-1: lists 10 drops, largest first, with stable ids', () => {
    const drops = entries.filter(entry => entry.kind === 'drop');
    expect(drops).toHaveLength(10);
    const changes = drops.map(entry => entry.changeGbp ?? 0);
    expect(changes).toEqual([...changes].sort((a, b) => a - b));
    expect(changes.every(change => change < 0)).toBe(true);
    const [first] = drops;
    expect(first?.id).toBe(`drop:${first?.listingId}:2026-11-14`);
    expect(first?.previousPriceGbp).toBe(
      (first?.priceGbp ?? 0) - (first?.changeGbp ?? 0),
    );
  });

  it('AC-2: picks are new to a profile top 10, and one snapshot gives none', () => {
    const picks = entries.filter(entry => entry.kind === 'pick');
    expect(picks.length).toBeGreaterThan(0);
    for (const pick of picks) {
      const profileId = pick.profileId ?? '';
      expect(pick.id).toBe(`pick:${profileId}:${pick.listingId}:2026-11-14`);
      expect(pick.rank).toBeLessThanOrEqual(10);
      expect(topTen(previous, profileId).has(pick.listingId)).toBe(false);
    }
    const expected = data.profiles.flatMap(profile => {
      const before = topTen(previous, profile.id);
      return data.rows.filter(row => {
        const rank = row.figures[profile.id]?.rank;
        return rank !== undefined && rank <= 10 && !before.has(row.id);
      });
    });
    expect(picks).toHaveLength(expected.length);
    expect(feedEntries(buildRankingData(previous), null)).toEqual([]);
  });
});
