// MacFinder (structured adapter, third-party refurbished).
//
// MacFinder runs WordPress with WooCommerce. Its public WordPress REST API
// (/wp-json/wp/v2/product) lists every product with its stock status and
// product attributes as CSS classes, but no price. Each in-stock Apple
// silicon Mac's own page carries a schema.org Product with the price.
// robots.txt allows both.
//
// The title and summary state the chip, CPU and GPU cores, memory and
// storage, for example
//   "2025 Apple MacBook Air 13-inch M4 10-core 16GB 512GB – Starlight"
//   "Apple MacBook Air 13-inch featuring an M4 10-core 10 Core CPU and
//    10-core GPU, 16GB RAM and 512GB Flash SSD."
// The attributes repeat these values. A product whose text and attributes
// disagree is skipped, because the correct value cannot be told.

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

const ORIGIN = 'https://macfinder.co.uk';
const SELLER = 'MacFinder';
const PAGE_SIZE = 100;
const MAX_PAGES = 100;
const FIELDS = 'id,link,title,excerpt,class_list';

const restProductSchema = z.looseObject({
  link: z.string(),
  title: z.looseObject({rendered: z.string()}),
  excerpt: z.looseObject({rendered: z.string()}),
  // WordPress sends a list, or an object keyed by position.
  class_list: z.union([
    z.array(z.string()),
    z.record(z.string(), z.string()).transform(record => Object.values(record)),
  ]),
});

/** A product from the catalogue, before its price is read. */
export interface MacFinderCandidate {
  readonly url: string;
  readonly title: string;
  readonly model: string;
  readonly year: number | null;
  readonly chipFamily: string;
  readonly cpuCores: number;
  readonly gpuCores: number;
  readonly ramGb: number;
  readonly ssdGb: number;
  readonly grade: string | null;
  readonly warrantyMonths: number | null;
}

export type CandidateResult =
  | {readonly kind: 'candidate'; readonly candidate: MacFinderCandidate}
  | {readonly kind: 'skip'; readonly reason: string | null};

function text(html: string): string {
  return normaliseText(load(`<p>${html}</p>`).text());
}

function attribute(list: readonly string[], prefix: string): string | null {
  const found = list.find(name => name.startsWith(prefix));
  return found === undefined ? null : found.slice(prefix.length);
}

function words(slug: string): string {
  return slug.replace(/-\d+$/, '').replace(/-/g, ' ');
}

const TITLE =
  /^(20\d{2})\s+Apple\s+(.+?)\s+(M\d+(?:\s+(?:Pro|Max|Ultra))?)\b(.*?)\s+(\d+(?:GB|TB))\s+(\d+(?:GB|TB))\b/i;

/** "10-core", "10-core CPU" or "- 32 Core" in the part of a title after the chip. */
function titleCpuCores(rest: string): number | null {
  const match = /(?:^|\s|-)\s*(\d+)[- ]core(?!\s+GPU)/i.exec(rest);
  return match?.[1] === undefined ? null : Number(match[1]);
}

function titleGpuCores(rest: string): number | null {
  const match = /(\d+)-core\s+GPU/i.exec(rest);
  return match?.[1] === undefined ? null : Number(match[1]);
}

function firstNumber(pattern: RegExp, value: string): number | null {
  const match = pattern.exec(value)?.[1];
  return match === undefined ? null : Number(match);
}

/** Reads one catalogue entry. Skips anything not in stock or not checkable. */
export function parseMacFinderProduct(raw: unknown): CandidateResult {
  const parsed = restProductSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      kind: 'skip',
      reason: 'Skipped a catalogue entry with an unexpected shape.',
    };
  }
  const product = parsed.data;
  const list = product.class_list;
  if (!list.includes('instock')) {
    return {kind: 'skip', reason: null};
  }
  const title = text(product.title.rendered);
  const match = TITLE.exec(title);
  if (match === null) {
    // Intel Macs, the MacBook Neo, iPhones and iPads.
    return {kind: 'skip', reason: null};
  }
  const [
    ,
    year = '',
    modelText = '',
    chip = '',
    rest = '',
    ram = '',
    ssd = '',
  ] = match;
  const summary = text(product.excerpt.rendered);
  const summaryCpu = firstNumber(/(\d+)\s+Core CPU/i, summary);
  const summaryGpu = firstNumber(/(\d+)-core GPU/i, summary);
  const titleCpu = titleCpuCores(rest);
  const titleGpu = titleGpuCores(rest);
  const cpuCores = summaryCpu ?? titleCpu;
  const gpuCores = summaryGpu ?? titleGpu;
  const chipFamily = canonicalChipFamily(chip);
  const inches = /(\d+)(?:\.\d+)?-inch/.exec(modelText)?.[1] ?? null;
  const model = canonicalModel(
    modelText.replace(/^iMac\s+[\d.]+K\s+/i, 'iMac '),
    inches,
  );
  const ramGb = parseCapacityGb(ram);
  const ssdGb = parseCapacityGb(ssd);
  if (
    cpuCores === null ||
    gpuCores === null ||
    chipFamily === null ||
    model === null ||
    ramGb === null ||
    ssdGb === null
  ) {
    return {
      kind: 'skip',
      reason: `Skipped "${title}": chip, cores, memory or storage not stated.`,
    };
  }

  // Cross-check every statement of a value against the others.
  const conflicts: string[] = [];
  const processor = attribute(list, 'pa_processor-model-');
  if (processor !== null && words(processor) !== chipFamily.toLowerCase()) {
    conflicts.push(`chip ${processor}`);
  }
  for (const [name, values] of [
    ['CPU cores', [summaryCpu, titleCpu]],
    [
      'GPU cores',
      [
        summaryGpu,
        titleGpu,
        firstNumber(/(\d+)-core/, attribute(list, 'pa_gpu_options-') ?? ''),
      ],
    ],
  ] as const) {
    const stated = new Set(values.filter(value => value !== null));
    if (stated.size > 1) {
      conflicts.push(`${name} ${[...stated].join(' and ')}`);
    }
  }
  const memory = attribute(list, 'pa_memory_options-');
  if (
    memory !== null &&
    parseCapacityGb(memory.replace(/-\d+$/, '')) !== ramGb
  ) {
    conflicts.push(`memory ${memory}`);
  }
  if (conflicts.length > 0) {
    return {
      kind: 'skip',
      reason: `Skipped "${title}": its text and attributes disagree (${conflicts.join(', ')}).`,
    };
  }

  const condition = attribute(list, 'pa_condition-');
  const warranty = /^(\d+)-year/.exec(
    attribute(list, 'pa_warranty-length-') ?? '',
  )?.[1];
  return {
    kind: 'candidate',
    candidate: {
      url: product.link,
      title,
      model,
      year: Number(year),
      chipFamily,
      cpuCores,
      gpuCores,
      ramGb,
      ssdGb,
      grade:
        condition === null
          ? null
          : words(condition).replace(/^\w/, first => first.toUpperCase()),
      warrantyMonths: warranty === undefined ? null : Number(warranty) * 12,
    },
  };
}

const offerSchema = z.looseObject({
  price: z.union([z.string(), z.number()]).optional(),
  priceCurrency: z.string().optional(),
  availability: z.string().optional(),
  priceSpecification: z
    .array(
      z.looseObject({
        price: z.union([z.string(), z.number()]),
        priceCurrency: z.string(),
      }),
    )
    .optional(),
});

const productLdSchema = z.looseObject({
  '@type': z.literal('Product'),
  offers: z.array(offerSchema).min(1),
});

export interface MacFinderOffer {
  readonly priceGbp: number;
  readonly inStock: boolean;
}

/** Reads the price and stock status from a product page's JSON-LD. */
export function parseMacFinderOffer(html: string): MacFinderOffer | null {
  const $ = load(html);
  let offer: MacFinderOffer | null = null;
  $('script[type="application/ld+json"]').each((_index, element) => {
    let data: unknown;
    try {
      data = JSON.parse($(element).text());
    } catch {
      return;
    }
    const product = productLdSchema.safeParse(data);
    const first = product.success ? product.data.offers[0] : undefined;
    if (first === undefined || offer !== null) {
      return;
    }
    const specification = first.priceSpecification?.find(
      candidate => candidate.priceCurrency === 'GBP',
    );
    const price =
      specification?.price ??
      (first.priceCurrency === 'GBP' ? first.price : undefined);
    const priceGbp = Number(price);
    if (price !== undefined && Number.isFinite(priceGbp)) {
      offer = {
        priceGbp,
        inStock: (first.availability ?? '').endsWith('InStock'),
      };
    }
  });
  return offer;
}

function toListing(
  candidate: MacFinderCandidate,
  priceGbp: number,
  retrievedDate: string,
): RawListing {
  return {
    title: candidate.title,
    model: candidate.model,
    year: candidate.year,
    formFactor: formFactorOf(candidate.model),
    deviceClass: 'mac',
    os: 'macos',
    chipFamily: candidate.chipFamily,
    cpuCores: candidate.cpuCores,
    gpuCores: candidate.gpuCores,
    ramGb: candidate.ramGb,
    ssdGb: candidate.ssdGb,
    condition: 'third-party-refurbished',
    grade: candidate.grade,
    warrantyMonths: candidate.warrantyMonths,
    priceGbp,
    rrpGbp: null,
    seller: SELLER,
    sourceUrl: candidate.url,
    retrievedDate,
    collectedBy: 'structured',
    sku: null,
    note: null,
  };
}

export const macFinder: SourceAdapter = {
  id: 'macfinder',
  kind: 'structured',
  condition: 'third-party-refurbished',
  name: 'MacFinder',
  url: `${ORIGIN}/product-category/refurbished-macs/`,
  async collect(context: CollectContext): Promise<readonly RawListing[]> {
    const candidates: MacFinderCandidate[] = [];
    for (let page = 1; page <= MAX_PAGES; page++) {
      const url = `${ORIGIN}/wp-json/wp/v2/product?per_page=${PAGE_SIZE}&page=${page}&_fields=${FIELDS}`;
      const response = await context.http.get(url);
      // WordPress answers 400 once the page number passes the last page.
      if (response.status === 400 && page > 1) {
        break;
      }
      if (response.status !== 200) {
        throw new Error(`${url} returned HTTP ${response.status}`);
      }
      const items: unknown = JSON.parse(response.body);
      if (!Array.isArray(items) || items.length === 0) {
        break;
      }
      for (const item of items) {
        const result = parseMacFinderProduct(item);
        if (result.kind === 'candidate') {
          candidates.push(result.candidate);
        } else if (result.reason !== null) {
          context.warn(result.reason);
        }
      }
    }

    const listings: RawListing[] = [];
    for (const candidate of candidates) {
      const page = await context.http.get(candidate.url);
      const offer = page.status === 200 ? parseMacFinderOffer(page.body) : null;
      if (offer === null) {
        context.warn(`Skipped "${candidate.title}": no price on its page.`);
      } else if (offer.inStock) {
        listings.push(
          toListing(candidate, offer.priceGbp, context.retrievedDate),
        );
      }
    }
    return listings;
  },
};
