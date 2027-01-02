import {readdirSync} from 'node:fs';
import path from 'node:path';

import AxeBuilder from '@axe-core/playwright';
import {expect, test} from '@playwright/test';
import type {Locator, Page} from '@playwright/test';

import {
  LATEST,
  listing,
  OLDER,
  profile,
  rankedIds,
  older,
  previousListing,
  results,
} from './fixture.js';

const DEFAULT = results.defaultProfileId;

/** Listing ids of the ranking rows currently shown, in order. */
async function shownIds(page: Page): Promise<readonly string[]> {
  return page
    .locator('.ranking-table tr.row')
    .evaluateAll(rows =>
      rows.map(row => row.getAttribute('data-listing-id') ?? ''),
    );
}

async function waitForIsland(page: Page): Promise<void> {
  await expect(page.locator('.find')).toHaveAttribute('data-hydrated', 'true');
}

async function openFind(page: Page, query = ''): Promise<void> {
  await page.goto(`find/${query}`);
  await waitForIsland(page);
}

async function openMoreFilters(page: Page): Promise<void> {
  const details = page.locator('details.more-filters');
  if ((await details.getAttribute('open')) === null) {
    await details.locator('summary').click();
  }
}

function gbp(amount: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

test.describe('home page', () => {
  test('shows the conclusion, the snapshot date and ten entries', async ({
    page,
  }) => {
    await page.goto('');
    await expect(page.getByTestId('conclusion')).toHaveText(
      profile(DEFAULT).conclusion.text,
    );
    await expect(page.getByTestId('snapshot-date')).toHaveText(LATEST);
    await expect(page.locator('html')).toHaveAttribute(
      'data-snapshot-date',
      LATEST,
    );
    const entries = page.getByTestId('top10').locator('li');
    await expect(entries).toHaveCount(10);
    const top = profile(DEFAULT).ranking.slice(0, 10);
    for (const [index, entry] of top.entries()) {
      const item = entries.nth(index);
      const source = listing(entry.listingId);
      await expect(item).toContainText(entry.summary);
      await expect(item).toContainText(gbp(source.priceGbp));
      await expect(item).toContainText(entry.valueScore.toFixed(2));
      await expect(item.locator('a.top10-name')).toHaveAttribute(
        'href',
        source.sourceUrl,
      );
    }
  });

  test('shows the chart with a text alternative, bands and comparison', async ({
    page,
  }) => {
    await page.goto('');
    const chart = page.locator('.chart svg[role="img"]');
    await expect(chart).toBeVisible();
    await expect(page.locator('#chart-desc')).toContainText(
      `${profile(DEFAULT).ranking.length} listings ranked`,
    );
    await expect(page.locator('.band')).toHaveCount(
      profile(DEFAULT).priceBandPicks.length,
    );
    await expect(
      page.getByRole('heading', {name: 'New versus refurbished'}),
    ).toBeVisible();
    await expect(page.getByRole('link', {name: 'full report'})).toHaveAttribute(
      'href',
      `/mac-value-index/reports/${LATEST}/`,
    );
  });

  test('conclusion and top 10 fit a laptop screen without scrolling', async ({
    page,
  }) => {
    await page.setViewportSize({width: 1366, height: 768});
    await page.goto('');
    await expect(page.getByTestId('conclusion')).toBeInViewport({ratio: 1});
    await expect(page.getByTestId('top10').locator('li').nth(9)).toBeInViewport(
      {ratio: 1},
    );
  });

  test('links to Find a Mac with a quick search that needs no JavaScript', async ({
    page,
  }) => {
    await page.goto('');
    await page.getByLabel('Budget up to (£)').fill('1500');
    await page.getByLabel('Type').selectOption('desktop');
    await page.getByRole('button', {name: 'Find', exact: true}).click();
    // The island can rewrite the query in its own key order once it loads.
    await expect(page).toHaveURL(url => {
      const params = new URL(url).searchParams;
      return (
        url.pathname === '/mac-value-index/find/' &&
        params.get('price') === '1500' &&
        params.get('form') === 'desktop'
      );
    });
    await waitForIsland(page);
    await expect(page.getByLabel('Maximum price (£)')).toHaveValue('1500');
    const ids = await shownIds(page);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      expect(listing(id).priceGbp).toBeLessThanOrEqual(1500);
      expect(listing(id).formFactor).toBe('desktop');
    }
    await expect(
      page.getByRole('link', {name: 'Find a Mac'}).first(),
    ).toHaveAttribute('href', '/mac-value-index/find/');
  });
});

test.describe('req-002-data-age: collection date in the footer', () => {
  for (const route of ['', 'find/', 'sources/']) {
    test(`AC-1: /${route} states the collection date`, async ({page}) => {
      await page.goto(route);
      const footer = page.getByTestId('footer-data-age');
      await expect(footer).toContainText(
        `Prices and stock as collected on ${LATEST}.`,
      );
      await expect(footer.locator('time')).toHaveAttribute('datetime', LATEST);
    });
  }
});

test.describe('Price history', () => {
  // Default rank 8. Its price fell from £1,659 to £1,609 between snapshots.
  const DROPPED = '929b0237a33eb2ef';

  test('req-002-change-column AC-1, req-004-lowest-seen AC-1: the table shows the change and the lowest price', async ({
    page,
  }) => {
    await openFind(page);
    const row = page.locator(`tr.row[data-listing-id="${DROPPED}"]`);
    await expect(row.locator('td[data-label="Change"]')).toHaveText('-£50');
    await expect(row.locator('td[data-label="Notes"]')).toContainText(
      'Lowest seen',
    );
  });

  test('req-002-change-column AC-2: drop=1&sort=change shows only the drops', async ({
    page,
  }) => {
    await openFind(page, '?drop=1&sort=change');
    await expect(page.locator('#find-drops')).toBeChecked();
    expect(await shownIds(page)).toHaveLength(10);
    await expect(
      page.locator('.ranking-table td[data-label="Change"]'),
    ).toHaveText(Array.from({length: 10}, () => '-£50'));
    await page.locator('#find-drops').uncheck();
    await expect(page).not.toHaveURL(/drop=1/);
    await openMoreFilters(page);
    await page.locator('#find-drops').check();
    await expect(page).toHaveURL(/drop=1/);
  });

  test('req-003-history-details AC-1: details list the price in each snapshot', async ({
    page,
  }) => {
    await openFind(page);
    const row = page.locator(`tr.row[data-listing-id="${DROPPED}"]`);
    await row.getByRole('button', {name: /Details/}).click();
    const history = page.getByTestId('price-history');
    await expect(history).toContainText(new RegExp(`${OLDER}\\s*£1,659`));
    await expect(history).toContainText(new RegExp(`${LATEST}\\s*£1,609`));
    await expect(history).toContainText(
      new RegExp(`Lowest seen\\s*£1,609 on ${LATEST}`),
    );
  });

  test('req-004-lowest-seen AC-2: the home page top 10 notes the drop', async ({
    page,
  }) => {
    await page.goto('');
    await expect(page.getByTestId('top10-change')).toHaveText(
      `Down £50 since ${OLDER}. Lowest price seen.`,
    );
  });
});

test.describe('Listing pages', () => {
  // Default rank 8. Its price fell from £1,659 to £1,609 between snapshots.
  const DROPPED = '929b0237a33eb2ef';

  test('req-002-listing-page AC-1: shows price, change, chart, history and scores', async ({
    page,
  }) => {
    await page.goto(`listing/${DROPPED}/`);
    const item = listing(DROPPED);
    await expect(page.locator('h1')).toHaveText(item.model);
    await expect(page.getByTestId('listing-price')).toHaveText('£1,609');
    await expect(page.getByTestId('listing-change')).toContainText('-£50');
    await expect(page.locator('svg.price-chart circle')).toHaveCount(2);
    const history = page.getByTestId('listing-history');
    await expect(history).toContainText('£1,659');
    await expect(history).toContainText('£1,609');
    await expect(
      page.getByTestId('listing-scores').locator('tbody tr'),
    ).toHaveCount(results.profiles.length);
    await expect(
      page.getByRole('link', {name: /seller listing/i}),
    ).toHaveAttribute('href', item.sourceUrl);
    await expect(page.getByTestId('footer-data-age')).toContainText(LATEST);
  });

  test('req-002-listing-page AC-2: one page per ranked listing, with no axe violation', async ({
    page,
  }) => {
    const ranked = new Set(
      results.profiles.flatMap(result =>
        result.ranking.map(entry => entry.listingId),
      ),
    );
    const built = readdirSync(
      path.join(import.meta.dirname, '..', 'dist', 'listing'),
    );
    expect(new Set(built)).toEqual(ranked);
    await page.goto(`listing/${DROPPED}/`);
    const {violations} = await new AxeBuilder({page})
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations.map(violation => violation.id)).toEqual([]);
  });
});

test.describe('Offer comparison', () => {
  const TWIN = '2523bdf66f2f5832';
  const NEW_TWIN = 'cf3e7e3dd5c105af';
  const LONE = '9d880928fe9c85c8';

  test('req-002-offer-table AC-1: twin offers, cheapest first', async ({
    page,
  }) => {
    await page.goto(`listing/${TWIN}/`);
    const rows = page.getByTestId('listing-offers').locator('tbody tr');
    await expect(rows).toHaveCount(2);
    await expect(rows.nth(0)).toContainText('£1,269');
    await expect(rows.nth(0)).toContainText('This offer');
    await expect(rows.nth(1)).toContainText('£1,499');
    await expect(rows.nth(1)).toContainText('£230 more');
    await expect(rows.nth(1).getByRole('link')).toHaveAttribute(
      'href',
      new RegExp(`listing/${NEW_TWIN}/$`),
    );
  });

  test('req-002-offer-table AC-2: no table for a lone offer, and axe', async ({
    page,
  }) => {
    await page.goto(`listing/${LONE}/`);
    await expect(page.getByTestId('listing-price')).toBeVisible();
    await expect(page.getByTestId('listing-offers')).toHaveCount(0);
    await page.goto(`listing/${TWIN}/`);
    const {violations} = await new AxeBuilder({page})
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations.map(violation => violation.id)).toEqual([]);
  });
});

test.describe('Market trend', () => {
  function rankedForms(snapshot: typeof results): string[] {
    const ranked = new Set(
      snapshot.profiles
        .find(result => result.profile.id === snapshot.defaultProfileId)
        ?.ranking.map(entry => entry.listingId),
    );
    return [
      ...new Set(
        snapshot.listings
          .filter(candidate => ranked.has(candidate.id))
          .map(candidate => candidate.formFactor),
      ),
    ];
  }

  test('req-002-trend-page AC-1: a line per form factor and a table row per point', async ({
    page,
  }) => {
    await page.goto('market/');
    const forms = rankedForms(results);
    const points = forms.length + rankedForms(older).length;
    await expect(page.locator('.trend-wide .trend-line')).toHaveCount(
      forms.length,
    );
    await expect(
      page.getByTestId('trend-table').locator('tbody tr'),
    ).toHaveCount(points);
    for (const form of forms) {
      await expect(page.getByTestId('trend-legend')).toContainText(
        form.charAt(0).toUpperCase() + form.slice(1),
      );
    }
    await expect(
      page.getByRole('navigation', {name: 'Main'}).getByRole('link', {
        name: 'Market',
      }),
    ).toHaveAttribute('aria-current', 'page');
  });

  test('req-002-trend-page AC-2: the method note, no script, and axe', async ({
    page,
  }) => {
    await page.goto('market/');
    await expect(page.getByTestId('trend-method')).toContainText(
      'same listing',
    );
    await expect(page.getByTestId('trend-method')).toContainText('mix');
    await expect(page.locator('script')).toHaveCount(0);
    const {violations} = await new AxeBuilder({page})
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations.map(violation => violation.id)).toEqual([]);
  });
});

test.describe('Watchlist', () => {
  const DROPPED = '929b0237a33eb2ef';

  test('req-002-watch-controls AC-1: watched rows persist and filter', async ({
    page,
  }) => {
    await openFind(page);
    const ids = rankedIds(DEFAULT).slice(0, 2);
    for (const id of ids) {
      const toggle = page
        .locator(`tr.row[data-listing-id="${id}"]`)
        .getByRole('button', {name: /Watch rank/});
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    }
    await page.reload();
    await waitForIsland(page);
    for (const id of ids) {
      await expect(
        page
          .locator(`tr.row[data-listing-id="${id}"]`)
          .getByRole('button', {name: /Watch rank/}),
      ).toHaveAttribute('aria-pressed', 'true');
    }
    await page.getByLabel('Watched only').check();
    await expect(page.locator('tr.row')).toHaveCount(2);
    expect(new URL(page.url()).search).not.toMatch(/watch/);
  });

  test('req-002-watch-controls AC-2: the status counts watched drops', async ({
    page,
  }) => {
    const steady = rankedIds(DEFAULT).find(id => {
      const before = previousListing(id);
      return before?.priceGbp === listing(id).priceGbp;
    });
    await page.addInitScript(
      ([key, value]) => {
        window.localStorage.setItem(key ?? '', value ?? '');
      },
      ['mvi-watchlist-v1', JSON.stringify([DROPPED, steady])],
    );
    await openFind(page);
    await expect(page.getByTestId('watch-status')).toContainText(
      '2 watched listings, 1 with a price drop',
    );
    const {violations} = await new AxeBuilder({page})
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations.map(violation => violation.id)).toEqual([]);
  });
});

test.describe('Saving against new', () => {
  // Apple refurbished at £1,269. The same configuration sells new for £1,499.
  const TWIN = '2523bdf66f2f5832';

  test('req-002-saving-display AC-1: the details row and listing page show the saving', async ({
    page,
  }) => {
    await openFind(page);
    const row = page.locator(`tr.row[data-listing-id="${TWIN}"]`);
    await row.getByRole('button', {name: /Details/}).click();
    const detail = page.locator(`#detail-${TWIN}`);
    await expect(detail).toContainText('£230 less than new (15%)');
    await expect(detail).toContainText('the cheapest new listing at £1,499');
    await page.goto(`listing/${TWIN}/`);
    const saving = page.getByTestId('listing-saving');
    await expect(saving).toContainText('£230 less than new (15%)');
    await expect(saving).toContainText('the cheapest new listing at £1,499');
  });
});

test.describe('Price drop feed', () => {
  test('req-003-feed-files AC-1: the build writes the feed and the JSON file', async ({
    request,
  }) => {
    const feedResponse = await request.get('feed.xml');
    expect(feedResponse.ok()).toBe(true);
    const feed = await feedResponse.text();
    const feedIds = [
      ...feed.matchAll(/<entry>\s*<id>[^<#]*#([^<]+)<\/id>/g),
    ].map(match => match[1]);
    const jsonResponse = await request.get('price-drops.json');
    expect(jsonResponse.ok()).toBe(true);
    const text = await jsonResponse.text();
    expect(JSON.parse(text)).toMatchObject({version: 1, snapshotDate: LATEST});
    const jsonIds = [...text.matchAll(/"id": ?"([^"]+)"/g)].map(
      match => match[1],
    );
    expect(jsonIds).toEqual(feedIds);
    expect(jsonIds.filter(id => id?.startsWith('drop:'))).toHaveLength(10);
    expect(text).toMatch(/"url": ?"[^"]*\/listing\/[0-9a-f]{16}\/"/);
  });

  test('req-003-feed-files AC-2: the head and footer link the feed', async ({
    page,
  }) => {
    await page.goto('');
    await expect(
      page.locator('link[rel="alternate"][type="application/atom+xml"]'),
    ).toHaveAttribute('href', /feed\.xml$/);
    const footer = page.locator('.site-footer');
    await expect(
      footer.getByRole('link', {name: /price drop feed/i}),
    ).toHaveAttribute('href', /feed\.xml$/);
    await expect(footer.getByRole('link', {name: /JSON/})).toHaveAttribute(
      'href',
      /price-drops\.json$/,
    );
  });
});

test.describe('Links to listing pages', () => {
  const DROPPED = '929b0237a33eb2ef';

  test('req-003-page-links AC-1: the details row links to the page', async ({
    page,
  }) => {
    await openFind(page);
    const row = page.locator(`tr.row[data-listing-id="${DROPPED}"]`);
    await row.getByRole('button', {name: /Details/}).click();
    await page
      .locator(`#detail-${DROPPED}`)
      .getByRole('link', {name: /Listing page/})
      .click();
    await expect(page).toHaveURL(new RegExp(`listing/${DROPPED}/$`));
  });

  test('req-003-page-links AC-1: a compare column links to the page', async ({
    page,
  }) => {
    await openFind(page, `?cmp=${DROPPED}`);
    await page
      .getByTestId('compare')
      .getByRole('link', {name: /Listing page/})
      .click();
    await expect(page).toHaveURL(new RegExp(`listing/${DROPPED}/$`));
  });

  test('req-003-page-links AC-1: a top 10 entry links to the page', async ({
    page,
  }) => {
    const first = rankedIds(DEFAULT)[0] ?? '';
    await page.goto('');
    await page
      .getByTestId('top10')
      .locator('li')
      .first()
      .getByRole('link', {name: /Listing page/})
      .click();
    await expect(page).toHaveURL(new RegExp(`listing/${first}/$`));
  });
});

test.describe('Compare listings', () => {
  const compareBox = (page: Page, index: number): Locator =>
    page
      .locator('.ranking-table tr.row')
      .nth(index)
      .getByRole('checkbox', {name: /Compare/});
  const panelColumns = (page: Page): Locator =>
    page.getByTestId('compare').locator('thead th[data-listing-id]');

  test('req-003-compare-panel AC-1: ticks up to four and disables the rest', async ({
    page,
  }) => {
    await openFind(page);
    await expect(page.getByTestId('compare')).toHaveCount(0);
    for (const index of [0, 1, 2, 3]) {
      await compareBox(page, index).check();
    }
    await expect(panelColumns(page)).toHaveCount(4);
    const ids = rankedIds(DEFAULT).slice(0, 4);
    await expect(page).toHaveURL(new RegExp(`cmp=${ids.join('%2C')}`));
    await expect(compareBox(page, 4)).toBeDisabled();
    await expect(compareBox(page, 0)).toBeEnabled();
  });

  test('req-003-compare-panel AC-2: a shared link opens the comparison', async ({
    page,
  }) => {
    const ids = rankedIds(DEFAULT).slice(0, 2);
    await openFind(page, `?cmp=${ids.join(',')}`);
    await expect(panelColumns(page)).toHaveCount(2);
    const panel = page.getByTestId('compare');
    await expect(panel.locator('tbody tr').first()).toContainText('Price');
    await expect(panel.getByText('Best').first()).toBeVisible();
    const {violations} = await new AxeBuilder({page})
      .include('[data-testid="compare"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations.map(violation => violation.id)).toEqual([]);
  });

  test('req-003-compare-panel AC-3: remove and clear close the panel', async ({
    page,
  }) => {
    const ids = rankedIds(DEFAULT).slice(0, 2);
    await openFind(page, `?cmp=${ids.join(',')}`);
    await page
      .getByTestId('compare')
      .getByRole('button', {name: /Remove/})
      .first()
      .click();
    await expect(panelColumns(page)).toHaveCount(1);
    await page.getByRole('button', {name: 'Clear comparison'}).click();
    await expect(page.getByTestId('compare')).toHaveCount(0);
    await expect(page).not.toHaveURL(/cmp=/);
  });
});

test.describe('Find a Mac', () => {
  test('makes no network request beyond its own origin', async ({page}) => {
    const external: string[] = [];
    page.on('request', request => {
      if (!request.url().startsWith('http://localhost')) {
        external.push(request.url());
      }
    });
    await openFind(page);
    await page.getByLabel('Rank by').selectOption('cpu-heavy');
    await page.getByLabel('Search').fill('mac mini');
    expect(external).toEqual([]);
  });

  test('starts with the default profile in rank order and shows the best match', async ({
    page,
  }) => {
    await openFind(page);
    expect(await shownIds(page)).toEqual(rankedIds(DEFAULT));
    await expect(
      page.locator('.ranking-table th[aria-sort="ascending"]'),
    ).toHaveText(/Rank/);
    await expect(page.getByTestId('best-match')).toHaveAttribute(
      'data-listing-id',
      rankedIds(DEFAULT)[0] ?? '',
    );
  });

  test('req-003-class-os-filter AC-3: a Mac-only snapshot offers no class or OS select', async ({
    page,
  }) => {
    await openFind(page);
    await expect(page.locator('#find-form')).toHaveCount(1);
    await expect(page.locator('#find-device')).toHaveCount(0);
    await expect(page.locator('#find-os')).toHaveCount(0);
    await expect(page.getByTestId('hidden-classes')).toHaveCount(0);
  });

  test('switching profile shows that profile’s order from results.json', async ({
    page,
  }) => {
    await openFind(page);
    for (const id of ['cpu-heavy', 'memory-heavy']) {
      await page.getByLabel('Rank by').selectOption(id);
      expect(await shownIds(page)).toEqual(rankedIds(id));
      await expect(page).toHaveURL(new RegExp(`profile=${id}`));
    }
    const first = profile('memory-heavy').ranking[0];
    await expect(
      page
        .locator('.ranking-table tr.row')
        .first()
        .locator('td[data-label="Value score"]'),
    ).toHaveText((first?.valueScore ?? 0).toFixed(2));
  });

  test('own weighting starts from the profile and re-ranks in the browser', async ({
    page,
  }) => {
    await openFind(page);
    await page.getByLabel('Rank by').selectOption('custom');
    await expect(page.getByTestId('weights')).toBeVisible();
    // Starting from the published weights reproduces the published order.
    expect(await shownIds(page)).toEqual(rankedIds(DEFAULT));
    await expect(page).toHaveURL(/profile=custom&w=30%2C35%2C15%2C10%2C10/);

    // Put all the weight on the GPU and bandwidth.
    for (const [label, value] of [
      ['Multi-core', '0'],
      ['Memory headroom', '0'],
      ['Single-core', '0'],
      ['Usable storage', '0'],
      ['GPU and bandwidth', '100'],
    ] as const) {
      await page.getByRole('slider', {name: label}).fill(value);
    }
    await expect(
      page.locator('output[for="weight-gpuAndBandwidth"]'),
    ).toHaveText('100%');
    await expect(page.locator('.ranking-status')).toContainText(
      'your own weighting',
    );
    const reordered = await shownIds(page);
    expect(reordered).not.toEqual(rankedIds(DEFAULT));
    expect([...reordered].sort()).toEqual([...rankedIds(DEFAULT)].sort());

    await page.reload();
    await waitForIsland(page);
    expect(await shownIds(page)).toEqual(reordered);
  });

  test('search narrows the list without changing ranks', async ({page}) => {
    await openFind(page);
    await page.getByLabel('Search').fill('mac mini');
    await expect(page).toHaveURL(/q=mac\+mini/);
    const ids = await shownIds(page);
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.length).toBeLessThan(rankedIds(DEFAULT).length);
    for (const id of ids) {
      expect(listing(id).model).toBe('Mac mini');
    }
    const ranks = await page
      .locator('.ranking-table tr.row td:first-child')
      .allInnerTexts();
    const published = profile(DEFAULT).ranking;
    expect(ranks.map(rank => rank.trim())).toEqual(
      ids.map(id =>
        String(published.find(entry => entry.listingId === id)?.rank),
      ),
    );
    await page.getByLabel('Search').fill('no such mac');
    await expect(page.locator('.ranking-table')).toContainText(
      'No listing matches.',
    );
    await expect(page.locator('.best-match')).toContainText(
      'No listing matches',
    );
  });

  test('filters keep the backend rank and survive a reload', async ({page}) => {
    await openFind(page);
    await page.getByLabel('Desktop or laptop').selectOption('laptop');
    await page.getByLabel('Minimum RAM').selectOption('24');
    await page.getByLabel('Maximum price (£)').fill('4000');
    await openMoreFilters(page);
    await page.getByLabel('Apple refurbished').check();

    const expected = profile(DEFAULT)
      .ranking.filter(entry => {
        const source = listing(entry.listingId);
        return (
          source.formFactor === 'laptop' &&
          source.condition === 'apple-refurbished' &&
          source.ramGb >= 24 &&
          source.priceGbp <= 4000
        );
      })
      .map(entry => ({id: entry.listingId, rank: String(entry.rank)}));
    expect(expected.length).toBeGreaterThan(0);
    await expect(page.locator('.ranking-table tr.row')).toHaveCount(
      expected.length,
    );
    expect(await shownIds(page)).toEqual(expected.map(item => item.id));
    const ranks = await page
      .locator('.ranking-table tr.row td:first-child')
      .allInnerTexts();
    expect(ranks.map(rank => rank.trim())).toEqual(
      expected.map(item => item.rank),
    );
    await expect(page.locator('.ranking-status')).toContainText(
      `${expected.length} of ${profile(DEFAULT).ranking.length} listings match`,
    );

    await expect(page).toHaveURL(
      /condition=apple-refurbished&form=laptop&ram=24&price=4000/,
    );
    await page.reload();
    await waitForIsland(page);
    expect(await shownIds(page)).toEqual(expected.map(item => item.id));
    await expect(page.getByLabel('Desktop or laptop')).toHaveValue('laptop');
    // More filters opens by itself when one of its filters is in use.
    await expect(page.locator('details.more-filters')).toHaveAttribute(
      'open',
      '',
    );
    await expect(page.getByLabel('Apple refurbished')).toBeChecked();

    await page.getByRole('button', {name: 'Reset'}).click();
    expect(await shownIds(page)).toEqual(rankedIds(DEFAULT));
    await expect(page).not.toHaveURL(/\?/);
  });

  test('filters by the local LLMs a Mac must run and by benchmarks', async ({
    page,
  }) => {
    await openFind(page);
    await page.getByLabel('Must run local LLMs up to').selectOption('32B');
    await openMoreFilters(page);
    await page.getByLabel('Minimum multi-core score').fill('20000');
    const classes = profile(DEFAULT).profile.modelClasses.map(c => c.label);
    const ids = await shownIds(page);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      const entry = profile(DEFAULT).ranking.find(
        item => item.listingId === id,
      );
      expect(
        classes.indexOf(entry?.derived.modelClass ?? ''),
      ).toBeGreaterThanOrEqual(classes.indexOf('32B'));
      expect(listing(id).chip?.multiCore ?? 0).toBeGreaterThanOrEqual(20000);
    }
    await expect(page).toHaveURL(/cls=32B&mc=20000/);
  });

  test('sorts by a column, exposes aria-sort and survives a reload', async ({
    page,
  }) => {
    await openFind(page);
    const priceHeader = page.locator('.ranking-table th', {hasText: 'Price'});
    await priceHeader.getByRole('button').click();
    await expect(priceHeader).toHaveAttribute('aria-sort', 'ascending');
    const byPrice = [...profile(DEFAULT).ranking].sort(
      (a, b) =>
        listing(a.listingId).priceGbp - listing(b.listingId).priceGbp ||
        a.rank - b.rank,
    );
    expect(await shownIds(page)).toEqual(byPrice.map(e => e.listingId));

    await priceHeader.getByRole('button').click();
    await expect(priceHeader).toHaveAttribute('aria-sort', 'descending');
    await expect(page).toHaveURL(/sort=price&dir=desc/);
    await page.reload();
    await waitForIsland(page);
    await expect(
      page.locator('.ranking-table th', {hasText: 'Price'}),
    ).toHaveAttribute('aria-sort', 'descending');
    expect((await shownIds(page))[0]).toBe(byPrice.at(-1)?.listingId);
    await expect(
      page.locator('.ranking-table th', {hasText: 'Rank'}),
    ).toHaveAttribute('aria-sort', 'none');
  });

  test('row expansion shows components, benchmarks and the source', async ({
    page,
  }) => {
    await openFind(page);
    const first = profile(DEFAULT).ranking[0];
    if (first === undefined) {
      throw new Error('fixture has no ranking');
    }
    const source = listing(first.listingId);
    const button = page.locator('.expand-button').first();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    const detail = page.locator('.ranking-table tr.detail').first();
    await expect(detail).toContainText(
      `${first.components.multiCore.weighted.toFixed(1)} of 30`,
    );
    await expect(detail).toContainText(first.derived.modelClass, {
      ignoreCase: true,
    });
    await expect(detail).toContainText(
      gbp(Math.round(first.derived.gbpPerGbRam * 100) / 100),
    );
    await expect(detail).toContainText(source.retrievedDate);
    await expect(
      detail.getByRole('link', {name: `${source.seller} listing`}),
    ).toHaveAttribute('href', source.sourceUrl);
    await button.click();
    await expect(page.locator('.ranking-table tr.detail')).toHaveCount(0);
  });

  test('is usable with the keyboard alone', async ({page}) => {
    await openFind(page);
    await page.getByLabel('Search').focus();
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Rank by')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Desktop or laptop')).toBeFocused();
    const sortButton = page
      .locator('.ranking-table th', {hasText: 'Value score'})
      .getByRole('button');
    await sortButton.focus();
    await page.keyboard.press('Enter');
    await expect(
      page.locator('.ranking-table th', {hasText: 'Value score'}),
    ).toHaveAttribute('aria-sort', 'descending');
    const outline = await sortButton.evaluate(
      element => getComputedStyle(element).outlineStyle,
    );
    expect(outline).not.toBe('none');
  });
});

test.describe('reports', () => {
  test('lists every snapshot, newest first', async ({page}) => {
    await page.goto('reports/');
    const links = page.locator('.report-list a');
    await expect(links).toHaveText([LATEST, OLDER]);
    await expect(page.locator('.report-list li').first()).toContainText(
      'Latest',
    );
  });

  test('renders the report and the downloads resolve', async ({
    page,
    request,
  }) => {
    await page.goto(`reports/${LATEST}/`);
    const report = page.getByTestId('report');
    await expect(
      report.getByRole('heading', {name: `Mac value index: ${LATEST}`}),
    ).toBeVisible();
    await expect(
      report.getByRole('heading', {name: 'Conclusion'}),
    ).toBeVisible();
    await expect(report.locator('table').first()).toBeVisible();

    const markdown = page.getByRole('link', {name: /markdown/});
    const csv = page.getByRole('link', {name: /CSV/});
    for (const [link, start] of [
      [markdown, '# Mac value index'],
      [csv, 'rank,listing_id'],
    ] as const) {
      const href = await link.getAttribute('href');
      expect(href).toMatch(/^\/mac-value-index\/reports\//);
      const response = await request.get(href ?? '');
      expect(response.status()).toBe(200);
      expect((await response.text()).startsWith(start)).toBe(true);
    }
  });

  test('marks an older report and links to the latest ranking', async ({
    page,
  }) => {
    await page.goto(`reports/${OLDER}/`);
    await expect(page.getByText('This is an older snapshot.')).toBeVisible();
  });
});

test.describe('other pages', () => {
  test('methodology shows the weights and the Geekbench version', async ({
    page,
  }) => {
    await page.goto('methodology/');
    const row = page.locator('tr', {hasText: 'secondary-dev-llm'});
    await expect(row.locator('td')).toHaveText(['30', '35', '15', '10', '10']);
    await expect(page.locator('main')).toContainText(
      `Geekbench ${results.geekbenchVersion}`,
    );
  });

  test('req-002-cross-platform-methodology AC-1: explains how a PC compares with a Mac', async ({
    page,
  }) => {
    await page.goto('methodology/');
    const section = page.locator('section[aria-labelledby="cross-platform"]');
    await expect(section.locator('h2')).toHaveText('Comparing Macs and PCs');
    await expect(section).toContainText(
      `Geekbench ${results.geekbenchVersion}`,
    );
    await expect(section).toContainText('OpenCL');
    await expect(section).toContainText('memory bandwidth');
    await expect(section).toContainText('20 scored listings');
    await expect(section.getByTestId('shown-classes')).toContainText('Mac');
  });

  test('req-002-cross-platform-methodology AC-2: no copy claims Macs alone', async ({
    page,
  }) => {
    await page.goto('methodology/');
    const intro = page.locator('main > p').first();
    await expect(intro).not.toContainText('Apple silicon Mac gives');
    await expect(intro).toContainText('PC');
    await page.goto('');
    const description = page.locator('meta[name="description"]');
    await expect(description).not.toHaveAttribute(
      'content',
      /Apple silicon Mac gives/,
    );
    await expect(description).toHaveAttribute('content', /PC/);
  });

  test('sources lists every source with status and retrieval date', async ({
    page,
  }) => {
    await page.goto('sources/');
    for (const source of results.sources) {
      const row = page.locator('tr', {hasText: source.name});
      await expect(row).toContainText(source.retrievedDate);
      await expect(row).toContainText('OK');
    }
    await expect(page.locator('main')).toContainText('Not verified');
  });

  test('the 404 page works under the base path', async ({page}) => {
    const response = await page.goto('no-such-page/');
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole('heading', {name: 'Page not found'}),
    ).toBeVisible();
    await page.getByRole('link', {name: 'Latest ranking'}).click();
    await expect(page.getByTestId('conclusion')).toBeVisible();
  });

  test('sitemap, robots.txt and Open Graph metadata exist', async ({
    page,
    request,
  }) => {
    const robots = await request.get('robots.txt');
    expect(await robots.text()).toContain(
      'Sitemap: https://martinmayer-tech.github.io/mac-value-index/sitemap-index.xml',
    );
    expect((await request.get('sitemap-index.xml')).status()).toBe(200);
    const sitemap = await (await request.get('sitemap-0.xml')).text();
    expect(sitemap).toContain(
      `https://martinmayer-tech.github.io/mac-value-index/reports/${LATEST}/`,
    );
    await page.goto('');
    await expect(
      page.locator('meta[property="og:description"]'),
    ).toHaveAttribute('content', new RegExp(`Prices collected ${LATEST}`));
    for (const path of ['reports/', 'methodology/', 'sources/']) {
      await page.goto(path);
      await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `https://martinmayer-tech.github.io/mac-value-index/${path}`,
      );
    }
  });
});

test.describe('themes', () => {
  test('follows the system setting and can be switched by hand', async ({
    page,
  }) => {
    const background = (): Promise<string> =>
      page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.emulateMedia({colorScheme: 'light'});
    await page.goto('');
    const light = await background();
    await page.emulateMedia({colorScheme: 'dark'});
    const dark = await background();
    expect(dark).not.toBe(light);
    await page.getByRole('radio', {name: 'Light'}).check();
    expect(await background()).toBe(light);
    await page.emulateMedia({colorScheme: 'light'});
    await page.getByRole('radio', {name: 'Dark'}).check();
    expect(await background()).toBe(dark);
  });
});

test.describe('accessibility (axe, WCAG 2.2 AA)', () => {
  for (const path of [
    '',
    'find/',
    'find/?profile=custom&cls=14B&ssd=1000',
    'reports/',
    `reports/${LATEST}/`,
    'methodology/',
    'sources/',
  ]) {
    for (const colorScheme of ['light', 'dark'] as const) {
      test(`/${path} has no violations (${colorScheme})`, async ({page}) => {
        await page.emulateMedia({colorScheme});
        await page.goto(path);
        if (path.startsWith('find/')) {
          await waitForIsland(page);
        }
        const {violations} = await new AxeBuilder({page})
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(
          violations.map(violation => ({
            id: violation.id,
            nodes: violation.nodes.map(node => node.target.join(' ')),
          })),
        ).toEqual([]);
      });
    }
  }
});

test.describe('without JavaScript', () => {
  test.use({javaScriptEnabled: false});

  test('shows the conclusion, a working quick search and the full ranking', async ({
    page,
  }) => {
    await page.goto('');
    await expect(page.getByTestId('conclusion')).toHaveText(
      profile(DEFAULT).conclusion.text,
    );
    await expect(page.getByTestId('top10').locator('li')).toHaveCount(10);
    // The quick search is a plain form, so it works without JavaScript.
    await page.getByLabel('Memory').selectOption('24');
    await page.getByRole('button', {name: 'Find', exact: true}).click();
    await expect(page).toHaveURL(/\/find\/\?price=&ram=24/);
    // Without JavaScript, Find a Mac shows the full default ranking.
    expect(await shownIds(page)).toEqual(rankedIds(DEFAULT));
    await expect(page.getByLabel('Rank by')).toBeDisabled();
    await expect(page.locator('noscript')).toHaveCount(1);
    await page.getByRole('link', {name: 'Reports'}).click();
    await expect(page.locator('.report-list a').first()).toHaveText(LATEST);
  });
});

test.describe('on a phone @phone', () => {
  test('has no horizontal scrolling and stacks the table into cards', async ({
    page,
  }) => {
    for (const path of [
      '',
      'find/',
      'find/?profile=custom',
      `reports/${LATEST}/`,
      'sources/',
      'methodology/',
    ]) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow, `horizontal overflow on /${path}`).toBeLessThanOrEqual(
        0,
      );
    }
    await page.goto('find/');
    const display = await page
      .locator('.ranking-table tr.row td')
      .first()
      .evaluate(cell => getComputedStyle(cell).display);
    expect(display).toBe('grid');
    await waitForIsland(page);
    await page.getByLabel('Sort by').selectOption('price');
    await expect(page).toHaveURL(/sort=price/);
  });
});
