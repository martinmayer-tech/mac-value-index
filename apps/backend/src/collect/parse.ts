// Parsing helpers shared by every source adapter.

import type {FormFactor} from '@mvi/contracts';
import {load} from 'cheerio';
import {z} from 'zod';

const DESKTOP_MODELS = ['mac mini', 'mac studio', 'mac pro', 'imac'];

export function formFactorOf(model: string): FormFactor {
  const lower = model.toLowerCase();
  return DESKTOP_MODELS.some(name => lower.startsWith(name))
    ? 'desktop'
    : 'laptop';
}

/** Normalises the hyphen and space variants Apple uses in titles. */
export function normaliseText(text: string): string {
  return text
    .replace(/[\u2010-\u2015]/g, '-')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Parses "512gb", "1TB" or "16 GB" into GB (1 TB = 1,000 GB). */
export function parseCapacityGb(text: string): number | null {
  const match = /^(\d+)\s*(gb|tb)$/i.exec(text.trim());
  if (match?.[1] === undefined || match[2] === undefined) {
    return null;
  }
  const amount = Number(match[1]);
  return match[2].toLowerCase() === 'tb' ? amount * 1000 : amount;
}

const MODEL_NAMES: readonly (readonly [RegExp, string])[] = [
  [/^mac\s*mini\b/i, 'Mac mini'],
  [/^mac\s*studio\b/i, 'Mac Studio'],
  [/^mac\s*pro\b/i, 'Mac Pro'],
  [/^imac\b/i, 'iMac'],
  [/^macbook\s*air\b/i, 'MacBook Air'],
  [/^macbook\s*pro\b/i, 'MacBook Pro'],
];

/**
 * Canonical model name, as the Apple UK adapters write it, so the same
 * configuration from different sellers can be compared: "Mac mini",
 * "Mac Studio", "iMac 24-inch", "MacBook Pro 14-inch".
 */
export function canonicalModel(
  name: string,
  screenInches: string | null,
): string | null {
  for (const [pattern, canonical] of MODEL_NAMES) {
    if (pattern.test(name.trim())) {
      return screenInches === null ||
        (formFactorOf(canonical) === 'desktop' && canonical !== 'iMac')
        ? canonical
        : `${canonical} ${screenInches}-inch`;
    }
  }
  return null;
}

/** Normalises a chip family name: "m2 PRO" to "M2 Pro". */
export function canonicalChipFamily(text: string): string | null {
  const match = /^m(\d+)(?:\s+(pro|max|ultra))?$/i.exec(text.trim());
  if (match?.[1] === undefined) {
    return null;
  }
  const tier = match[2];
  return tier === undefined
    ? `M${match[1]}`
    : `M${match[1]} ${tier.charAt(0).toUpperCase()}${tier.slice(1).toLowerCase()}`;
}

/**
 * Extracts the JSON object literal that follows a marker in a page's
 * inline script, by matching braces outside strings.
 */
export function extractJsonObject(html: string, marker: string): unknown {
  const markerAt = html.indexOf(marker);
  const start = markerAt < 0 ? -1 : html.indexOf('{', markerAt);
  if (start < 0) {
    return null;
  }
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let position = start; position < html.length; position++) {
    const character = html.charAt(position);
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (character === '\\') {
        escaped = true;
      } else if (character === '"') {
        inString = false;
      }
    } else if (character === '"') {
      inString = true;
    } else if (character === '{') {
      depth++;
    } else if (character === '}') {
      depth--;
      if (depth === 0) {
        try {
          const parsed: unknown = JSON.parse(html.slice(start, position + 1));
          return parsed;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

const offerSchema = z.looseObject({
  price: z.number().optional(),
  priceCurrency: z.string().optional(),
  sku: z.string().optional(),
});

const productLdSchema = z.looseObject({
  '@type': z.literal('Product'),
  name: z.string(),
  url: z.string().optional(),
  offers: z.array(offerSchema),
});

export interface ProductOffer {
  readonly name: string;
  readonly url: string | null;
  readonly sku: string | null;
  readonly priceGbp: number;
}

/** Reads schema.org Product blocks that carry a GBP offer price. */
export function parseProductOffers(html: string): readonly ProductOffer[] {
  const $ = load(html);
  const offers: ProductOffer[] = [];
  $('script[type="application/ld+json"]').each((_index, element) => {
    let data: unknown;
    try {
      data = JSON.parse($(element).text());
    } catch {
      return;
    }
    const product = productLdSchema.safeParse(data);
    const offer = product.success ? product.data.offers[0] : undefined;
    if (
      !product.success ||
      offer?.price === undefined ||
      offer.priceCurrency !== 'GBP'
    ) {
      return;
    }
    offers.push({
      name: product.data.name,
      url: product.data.url ?? null,
      sku: offer.sku ?? null,
      priceGbp: offer.price,
    });
  });
  return offers;
}
