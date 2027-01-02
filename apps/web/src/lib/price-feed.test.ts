import {JSDOM} from 'jsdom';
import {beforeAll, describe, expect, it} from 'vitest';

import type {SiteResults} from './load-results.js';
import {feedEntries, renderAtom} from './price-feed.js';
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
      results.profiles.find(result => result.profile.id === profileId)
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
    // Most of the previous top 10 stays, so picks stay well under 10 per profile.
    expect(picks.length).toBeLessThan(data.profiles.length * 10);
    expect(feedEntries(buildRankingData(previous), null)).toEqual([]);
  });
});

const SITE = 'https://example.github.io/mac-value-index/';
const ATOM = 'http://www.w3.org/2005/Atom';

function parse(xml: string): Document {
  const doc = new JSDOM(xml, {contentType: 'application/xml'}).window.document;
  expect(doc.getElementsByTagName('parsererror')).toHaveLength(0);
  return doc;
}

const child = (parent: Element, name: string): Element | undefined =>
  [...parent.children].find(node => node.localName === name);

describe('req-002-atom-feed: Atom 1.0', () => {
  it('AC-1: carries the required feed and entry elements', () => {
    const doc = parse(
      renderAtom(entries, {siteUrl: SITE, snapshotDate: '2026-11-14'}),
    );
    const feed = doc.documentElement;
    expect(feed.localName).toBe('feed');
    expect(feed.namespaceURI).toBe(ATOM);
    expect(child(feed, 'id')?.textContent).toBe(`${SITE}feed.xml`);
    expect(child(feed, 'title')?.textContent).toBeTruthy();
    expect(child(feed, 'updated')?.textContent).toBe('2026-11-14T00:00:00Z');
    expect(
      child(child(feed, 'author') ?? feed, 'name')?.textContent,
    ).toBeTruthy();
    const self = [...feed.children].find(
      node => node.localName === 'link' && node.getAttribute('rel') === 'self',
    );
    expect(self?.getAttribute('href')).toBe(`${SITE}feed.xml`);
    const items = [...feed.children].filter(node => node.localName === 'entry');
    expect(items).toHaveLength(entries.length);
    const [first] = items;
    const [firstEntry] = entries;
    expect(child(first ?? feed, 'id')?.textContent).toBe(
      `${SITE}#${firstEntry?.id ?? ''}`,
    );
    for (const item of items) {
      expect(child(item, 'title')?.textContent).toBeTruthy();
      expect(child(item, 'updated')?.textContent).toBe('2026-11-14T00:00:00Z');
      expect(child(item, 'summary')?.textContent).toBeTruthy();
      expect(child(item, 'link')?.getAttribute('href')).toMatch(
        new RegExp(`^${SITE}listing/[0-9a-f]{16}/$`),
      );
    }
    expect(child(first ?? feed, 'title')?.textContent).toMatch(
      / down £\d+ to £[\d,]+$/,
    );
  });

  it('AC-2: escapes XML in text', () => {
    const [firstEntry] = entries;
    if (firstEntry === undefined) throw new Error('no entries');
    const model = 'Mac <Pro> & "Studio"';
    const doc = parse(
      renderAtom([{...firstEntry, model}], {
        siteUrl: SITE,
        snapshotDate: '2026-11-14',
      }),
    );
    const item = [...doc.documentElement.children].find(
      node => node.localName === 'entry',
    );
    expect(child(item ?? doc.documentElement, 'title')?.textContent).toContain(
      model,
    );
  });
});
