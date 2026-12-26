// Hoxton Macs (structured adapter, third-party refurbished).
//
// The shop runs on Shopify, which publishes every product as JSON at
// /products.json. Each product is one model in one cosmetic grade; each
// variant is a memory, storage and (for Pro, Max and Ultra chips) GPU
// option with its own price and stock flag. robots.txt allows these paths.
//
// The title gives the model, chip family, CPU core count (Pro, Max and
// Ultra chips), year and grade, for example
//   "MacBook Pro 16-inch M2 Pro 12-core (Space Grey, 2023) - Fair".
// Base chips leave the core counts out of the title; they are read from
// the product's specification text only when it states exactly one value.

import {load} from 'cheerio';
import {z} from 'zod';

import {
  canonicalChipFamily,
  canonicalModel,
  formFactorOf,
  normaliseText,
  parseCapacityGb,
} from '../parse.js';
import type {CollectContext, RawListing, SourceAdapter} from '../types.js';

const ORIGIN = 'https://www.hoxtonmacs.co.uk';
const SELLER = 'Hoxton Macs';
const MAX_PAGES = 20;
const PAGE_SIZE = 250;

/** Hoxton Macs states "1 year warranty" on every refurbished Mac. */
export const HOXTON_WARRANTY_MONTHS = 12;

const variantSchema = z.looseObject({
  id: z.number(),
  title: z.string(),
  price: z.string(),
  available: z.boolean(),
  option1: z.string().nullable(),
  option2: z.string().nullable(),
  option3: z.string().nullable(),
});

const productSchema = z.looseObject({
  title: z.string(),
  handle: z.string(),
  product_type: z.string(),
  body_html: z.string().nullable().optional(),
  options: z.array(z.looseObject({name: z.string(), position: z.number()})),
  variants: z.array(variantSchema),
});
type Product = z.infer<typeof productSchema>;
type Variant = z.infer<typeof variantSchema>;

const pageSchema = z.looseObject({products: z.array(z.unknown())});

const TITLE =
  /^(.*?)\s+(M\d+(?:\s+(?:Pro|Max|Ultra))?)(?:\s+(\d+)-core)?\s*\(([^)]*)\)[^-]*-\s*(\w+)\s*$/i;

export interface ParsedTitle {
  readonly modelText: string;
  readonly chipFamily: string;
  readonly cpuCores: number | null;
  readonly year: number | null;
  readonly grade: string;
}

/** Reads model, chip, CPU cores, year and grade from a product title. */
export function parseHoxtonTitle(title: string): ParsedTitle | null {
  const match = TITLE.exec(normaliseText(title));
  if (match === null) {
    return null;
  }
  const [, modelText = '', chip = '', cores, inBrackets = '', grade = ''] =
    match;
  const chipFamily = canonicalChipFamily(chip);
  if (chipFamily === null) {
    return null;
  }
  const year = /\b(20\d{2})\b/.exec(inBrackets)?.[1];
  return {
    modelText: modelText.trim(),
    chipFamily,
    cpuCores: cores === undefined ? null : Number(cores),
    year: year === undefined ? null : Number(year),
    grade,
  };
}

/** The single value a specification text states, or null if none or several. */
export function singleCoreCount(
  text: string,
  unit: 'CPU' | 'GPU',
): number | null {
  const pattern = new RegExp(`(\\d+)-core ${unit}\\b`, 'gi');
  const values = new Set(
    [...normaliseText(text).matchAll(pattern)].map(match => Number(match[1])),
  );
  const [only] = values;
  return values.size === 1 && only !== undefined ? only : null;
}

function optionValue(
  product: Product,
  variant: Variant,
  name: RegExp,
): string | null {
  const option = product.options.find(candidate => name.test(candidate.name));
  if (option === undefined) {
    return null;
  }
  const values = [variant.option1, variant.option2, variant.option3];
  return values[option.position - 1] ?? null;
}

function bodyText(html: string | null | undefined): string {
  return html === null || html === undefined ? '' : load(html).text();
}

/** Turns one product into a listing per variant in stock. */
export function parseHoxtonProduct(
  raw: unknown,
  retrievedDate: string,
  warn: (message: string) => void,
): readonly RawListing[] {
  const parsedProduct = productSchema.safeParse(raw);
  if (!parsedProduct.success) {
    return [];
  }
  const product = parsedProduct.data;
  const inStock = product.variants.filter(variant => variant.available);
  if (inStock.length === 0 || !/^(mac|imac)/i.test(product.product_type)) {
    return [];
  }
  const title = parseHoxtonTitle(product.title);
  if (title === null) {
    // Intel Macs, the MacBook Neo and accessories have no M-series chip.
    return [];
  }
  const inches = /(\d+)-inch/.exec(
    `${product.product_type} ${title.modelText}`,
  )?.[1];
  const model = canonicalModel(product.product_type, inches ?? null);
  if (model === null) {
    warn(`Skipped "${product.title}": unrecognised model.`);
    return [];
  }
  const spec = bodyText(product.body_html);
  const cpuCores = title.cpuCores ?? singleCoreCount(spec, 'CPU');

  const listings: RawListing[] = [];
  for (const variant of inStock) {
    const gpuOption = optionValue(product, variant, /^gpu$/i);
    const gpuCores =
      gpuOption === null
        ? singleCoreCount(spec, 'GPU')
        : Number(/^(\d+)-core/i.exec(gpuOption.trim())?.[1] ?? Number.NaN);
    const memory = optionValue(product, variant, /^memory$/i);
    const storage = optionValue(product, variant, /^storage$/i);
    const ramGb = parseCapacityGb(memory ?? '');
    const ssdGb = parseCapacityGb((storage ?? '').replace(/\s*SSD$/i, ''));
    const priceGbp = Number(variant.price);
    const label = `"${product.title}" (${variant.title})`;
    if (cpuCores === null || gpuCores === null || Number.isNaN(gpuCores)) {
      warn(`Skipped ${label}: CPU or GPU core count not stated.`);
      continue;
    }
    if (ramGb === null || ssdGb === null || !Number.isFinite(priceGbp)) {
      warn(`Skipped ${label}: memory, storage or price unreadable.`);
      continue;
    }
    listings.push({
      title: normaliseText(`${product.title} ${variant.title}`),
      model,
      year: title.year,
      formFactor: formFactorOf(model),
      deviceClass: 'mac',
      os: 'macos',
      chipFamily: title.chipFamily,
      cpuCores,
      gpuCores,
      ramGb,
      ssdGb,
      condition: 'third-party-refurbished',
      grade: title.grade,
      warrantyMonths: HOXTON_WARRANTY_MONTHS,
      priceGbp,
      rrpGbp: null,
      seller: SELLER,
      sourceUrl: `${ORIGIN}/products/${product.handle}?variant=${variant.id}`,
      retrievedDate,
      collectedBy: 'structured',
      sku: String(variant.id),
      note: null,
    });
  }
  return listings;
}

export const hoxtonMacs: SourceAdapter = {
  id: 'hoxton-macs',
  kind: 'structured',
  condition: 'third-party-refurbished',
  name: 'Hoxton Macs',
  url: `${ORIGIN}/collections/refurbished-mac-studio`,
  async collect(context: CollectContext): Promise<readonly RawListing[]> {
    const listings: RawListing[] = [];
    for (let page = 1; page <= MAX_PAGES; page++) {
      const url = `${ORIGIN}/products.json?limit=${PAGE_SIZE}&page=${page}`;
      const response = await context.http.get(url);
      if (response.status !== 200) {
        throw new Error(`${url} returned HTTP ${response.status}`);
      }
      const parsed = pageSchema.safeParse(JSON.parse(response.body));
      if (!parsed.success) {
        throw new Error(`${url} is not a Shopify product feed.`);
      }
      if (parsed.data.products.length === 0) {
        return listings;
      }
      for (const product of parsed.data.products) {
        listings.push(
          ...parseHoxtonProduct(product, context.retrievedDate, context.warn),
        );
      }
    }
    context.warn(
      `Stopped after ${MAX_PAGES} pages; the catalogue may be larger.`,
    );
    return listings;
  },
};
