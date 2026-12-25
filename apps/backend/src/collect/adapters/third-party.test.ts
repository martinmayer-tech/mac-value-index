import {describe, expect, it} from 'vitest';
import {z} from 'zod';

import {fakeNetwork, fixture, testClient} from '../test-helpers.js';
import type {Route} from '../test-helpers.js';
import {rawListingSchema} from '../types.js';
import type {CollectContext} from '../types.js';

import {
  hoxtonMacs,
  parseHoxtonProduct,
  parseHoxtonTitle,
  singleCoreCount,
} from './hoxton-macs.js';
import {
  macFinder,
  parseMacFinderOffer,
  parseMacFinderProduct,
} from './macfinder.js';

const DATE = '2026-11-29';

function context(
  routes: Readonly<Record<string, Route>>,
  warnings: string[] = [],
): CollectContext {
  return {
    http: testClient(fakeNetwork(routes)),
    retrievedDate: DATE,
    warn: message => warnings.push(message),
  };
}

async function hoxtonProducts(): Promise<readonly unknown[]> {
  return z
    .object({products: z.array(z.unknown())})
    .parse(JSON.parse(await fixture('hoxton/products-page-1.json'))).products;
}

describe('hoxton-macs', () => {
  it('reads model, chip, CPU cores, year and grade from titles', () => {
    expect(
      parseHoxtonTitle(
        'MacBook Pro 16-inch M2 Pro 12-core (Space Grey, 2023) - Fair',
      ),
    ).toEqual({
      modelText: 'MacBook Pro 16-inch',
      chipFamily: 'M2 Pro',
      cpuCores: 12,
      year: 2023,
      grade: 'Fair',
    });
    expect(
      parseHoxtonTitle('iMac 24-inch M1 (2-ports, 2021) Blue - Excellent'),
    ).toMatchObject({chipFamily: 'M1', cpuCores: null, year: 2021});
    expect(parseHoxtonTitle('Mac mini M1 (2020) - Good')).toMatchObject({
      modelText: 'Mac mini',
      year: 2020,
    });
    expect(parseHoxtonTitle('MacBook Neo (Indigo, 2026) - Fair')).toBeNull();
    expect(parseHoxtonTitle('Apple iPhone 17 Pro - Premium')).toBeNull();
  });

  it('accepts a core count only when the text states exactly one', () => {
    expect(
      singleCoreCount('Apple M2 chip 8-core CPU, 10-core GPU', 'CPU'),
    ).toBe(8);
    expect(
      singleCoreCount('(8-core GPU) 30W adapter or (10-core GPU) 35W', 'GPU'),
    ).toBeNull();
    expect(singleCoreCount('no figures here', 'GPU')).toBeNull();
  });

  it('turns each in-stock variant into a listing', async () => {
    const warnings: string[] = [];
    const listings = (await hoxtonProducts()).flatMap(product =>
      parseHoxtonProduct(product, DATE, message => warnings.push(message)),
    );
    expect(listings.length).toBeGreaterThan(3);
    for (const listing of listings) {
      expect(rawListingSchema.safeParse(listing).success).toBe(true);
      expect(listing).toMatchObject({
        seller: 'Hoxton Macs',
        condition: 'third-party-refurbished',
        warrantyMonths: 12,
        collectedBy: 'structured',
        rrpGbp: null,
      });
      expect(listing.sourceUrl).toMatch(
        /^https:\/\/www\.hoxtonmacs\.co\.uk\/products\/[a-z0-9-]+\?variant=\d+$/,
      );
    }
    const pro = listings.find(listing => listing.chipFamily === 'M2 Pro');
    expect(pro).toMatchObject({
      model: 'MacBook Pro 16-inch',
      formFactor: 'laptop',
      cpuCores: 12,
      gpuCores: 19,
      year: 2023,
      grade: 'Good',
    });
    const ultra = listings.find(listing => listing.chipFamily === 'M2 Ultra');
    expect(ultra).toMatchObject({
      model: 'Mac Studio',
      formFactor: 'desktop',
      cpuCores: 24,
    });
    // The base M2 MacBook Air states its cores only in the specification.
    expect(
      listings.find(listing => listing.model === 'MacBook Air 13-inch'),
    ).toMatchObject({
      chipFamily: 'M2',
      cpuCores: 8,
    });
  });

  it('skips variants whose GPU core count is ambiguous, and non-Macs', async () => {
    const warnings: string[] = [];
    const listings = (await hoxtonProducts()).flatMap(product =>
      parseHoxtonProduct(product, DATE, message => warnings.push(message)),
    );
    expect(listings.some(listing => listing.chipFamily === 'M5 Max')).toBe(
      false,
    );
    expect(warnings.some(warning => warning.includes('M5 Max'))).toBe(true);
    expect(warnings.every(warning => !/iPhone|Neo/.test(warning))).toBe(true);
    expect(
      parseHoxtonProduct({unexpected: true}, DATE, () => undefined),
    ).toEqual([]);
  });

  it('pages through the catalogue until an empty page', async () => {
    const base = 'https://www.hoxtonmacs.co.uk/products.json?limit=250&page=';
    const listings = await hoxtonMacs.collect(
      context({
        [`${base}1`]: {body: await fixture('hoxton/products-page-1.json')},
        [`${base}2`]: {body: '{"products":[]}'},
      }),
    );
    expect(listings.length).toBeGreaterThan(3);
    await expect(
      hoxtonMacs.collect(context({[`${base}1`]: {status: 503 - 100}})),
    ).rejects.toThrow(/HTTP 403/);
    await expect(
      hoxtonMacs.collect(context({[`${base}1`]: {body: '{"items":[]}'}})),
    ).rejects.toThrow(/not a Shopify product feed/);
  });
});

async function macFinderItems(): Promise<readonly unknown[]> {
  return z
    .array(z.unknown())
    .parse(JSON.parse(await fixture('macfinder/products-page-1.json')));
}

describe('macfinder', () => {
  it('reads in-stock Apple silicon Macs from the catalogue', async () => {
    const results = (await macFinderItems()).map(parseMacFinderProduct);
    const candidates = results.flatMap(result =>
      result.kind === 'candidate' ? [result.candidate] : [],
    );
    expect(
      candidates.map(
        c =>
          `${c.chipFamily} ${c.cpuCores}/${c.gpuCores} ${c.ramGb}/${c.ssdGb}`,
      ),
    ).toEqual([
      'M4 10/10 16/512',
      'M3 Ultra 32/80 512/4000',
      'M1 Max 10/24 32/512',
      'M1 8/8 16/256',
    ]);
    expect(candidates[0]).toMatchObject({
      model: 'MacBook Air 13-inch',
      year: 2025,
      grade: 'Standard condition',
      warrantyMonths: 12,
    });
    expect(candidates[1]?.model).toBe('Mac Studio');
    // "iMac 4.5K 24-inch" becomes the canonical "iMac 24-inch".
    expect(candidates[3]?.model).toBe('iMac 24-inch');
  });

  it('skips a product whose text and attributes disagree', async () => {
    const reasons = (await macFinderItems())
      .map(parseMacFinderProduct)
      .flatMap(result =>
        result.kind === 'skip' && result.reason !== null ? [result.reason] : [],
      );
    expect(reasons).toContain(
      'Skipped "2026 Apple MacBook Pro 14-inch M5 10-core 16GB 1TB - Space Black": its text and attributes disagree (chip m6, GPU cores 10 and 12).',
    );
    expect(parseMacFinderProduct({unexpected: true})).toEqual({
      kind: 'skip',
      reason: 'Skipped a catalogue entry with an unexpected shape.',
    });
  });

  it('reads the price and stock from a product page', async () => {
    const offer = parseMacFinderOffer(
      await fixture('macfinder/product-macbook-air-m4.html'),
    );
    expect(offer?.inStock).toBe(true);
    expect(offer?.priceGbp).toBeGreaterThan(0);
    expect(parseMacFinderOffer('<html></html>')).toBeNull();
    expect(
      parseMacFinderOffer(
        '<script type="application/ld+json">{"@type":"Product","offers":[{"price":"999.00","priceCurrency":"GBP","availability":"https://schema.org/OutOfStock"}]}</script>',
      ),
    ).toEqual({priceGbp: 999, inStock: false});
  });

  it('collects listings with prices from product pages', async () => {
    const items = await macFinderItems();
    const page = await fixture('macfinder/product-macbook-air-m4.html');
    const routes: Record<string, Route> = {};
    const listUrl = (n: number): string =>
      `https://macfinder.co.uk/wp-json/wp/v2/product?per_page=100&page=${n}&_fields=id,link,title,excerpt,class_list`;
    routes[listUrl(1)] = {body: JSON.stringify(items)};
    routes[listUrl(2)] = {
      status: 400,
      body: '{"code":"rest_post_invalid_page_number"}',
    };
    for (const result of items.map(parseMacFinderProduct)) {
      if (result.kind === 'candidate') {
        routes[result.candidate.url] = {body: page};
      }
    }
    const warnings: string[] = [];
    const listings = await macFinder.collect(context(routes, warnings));
    expect(listings).toHaveLength(4);
    for (const listing of listings) {
      expect(rawListingSchema.safeParse(listing).success).toBe(true);
      expect(listing.seller).toBe('MacFinder');
    }
    expect(warnings).toHaveLength(1);

    await expect(
      macFinder.collect(context({[listUrl(1)]: {status: 500}})),
    ).rejects.toThrow(/HTTP 500/);
  });

  it('warns when a product page has no price', async () => {
    const items = (await macFinderItems()).slice(0, 1);
    const listUrl = (n: number): string =>
      `https://macfinder.co.uk/wp-json/wp/v2/product?per_page=100&page=${n}&_fields=id,link,title,excerpt,class_list`;
    const warnings: string[] = [];
    const listings = await macFinder.collect(
      context(
        {
          [listUrl(1)]: {body: JSON.stringify(items)},
          [listUrl(2)]: {body: '[]'},
        },
        warnings,
      ),
    );
    expect(listings).toEqual([]);
    expect(warnings[0]).toMatch(/no price on its page/);
  });
});

describe('req-002-adapters-set-device-fields: third-party adapters', () => {
  it('AC-1 hoxton-macs sets deviceClass mac and os macos on every listing', async () => {
    const base = 'https://www.hoxtonmacs.co.uk/products.json?limit=250&page=';
    const listings = await hoxtonMacs.collect(
      context({
        [`${base}1`]: {body: await fixture('hoxton/products-page-1.json')},
        [`${base}2`]: {body: '{"products":[]}'},
      }),
    );
    expect(listings.length).toBeGreaterThan(0);
    for (const listing of listings) {
      expect(listing).toMatchObject({deviceClass: 'mac', os: 'macos'});
    }
  });

  it('AC-1 macfinder sets deviceClass mac and os macos on every listing', async () => {
    const items = await macFinderItems();
    const page = await fixture('macfinder/product-macbook-air-m4.html');
    const routes: Record<string, Route> = {};
    const listUrl = (n: number): string =>
      `https://macfinder.co.uk/wp-json/wp/v2/product?per_page=100&page=${n}&_fields=id,link,title,excerpt,class_list`;
    routes[listUrl(1)] = {body: JSON.stringify(items)};
    routes[listUrl(2)] = {
      status: 400,
      body: '{"code":"rest_post_invalid_page_number"}',
    };
    for (const result of items.map(parseMacFinderProduct)) {
      if (result.kind === 'candidate') {
        routes[result.candidate.url] = {body: page};
      }
    }
    const listings = await macFinder.collect(context(routes));
    expect(listings.length).toBeGreaterThan(0);
    for (const listing of listings) {
      expect(listing).toMatchObject({deviceClass: 'mac', os: 'macos'});
    }
  });
});
