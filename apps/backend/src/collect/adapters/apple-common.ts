// Shared parsing for the Apple UK store pages.

import {normaliseText} from '../parse.js';

export {
  extractJsonObject,
  formFactorOf,
  normaliseText,
  parseCapacityGb,
  parseProductOffers,
} from '../parse.js';
export type {ProductOffer} from '../parse.js';

export const APPLE_ORIGIN = 'https://www.apple.com';
export const APPLE_SELLER = 'Apple UK';

/**
 * Apple UK states: "Most Apple hardware comes with a one-year limited
 * warranty" and "our standard one-year limited warranty with every Apple
 * Certified Refurbished product" (apple.com/uk/shop/refurbished/about).
 */
export const APPLE_WARRANTY_MONTHS = 12;

export interface ChipSpec {
  readonly chipFamily: string;
  readonly cpuCores: number;
  readonly gpuCores: number;
}

const CHIP_PATTERN =
  /\b(M\d+(?: (?:Pro|Max|Ultra))?) chip\b.*?(\d+)-core CPU\b.*?(\d+)-core GPU\b/i;

/** Reads the chip family and core counts from a product title. */
export function parseChip(title: string): ChipSpec | null {
  const match = CHIP_PATTERN.exec(normaliseText(title));
  if (
    match?.[1] === undefined ||
    match[2] === undefined ||
    match[3] === undefined
  ) {
    return null;
  }
  const family = match[1].replace(
    /^m(\d+)(?: (pro|max|ultra))?$/i,
    (_all, generation: string, tier: string | undefined) =>
      tier === undefined
        ? `M${generation}`
        : `M${generation} ${tier.charAt(0).toUpperCase()}${tier.slice(1).toLowerCase()}`,
  );
  return {
    chipFamily: family,
    cpuCores: Number(match[2]),
    gpuCores: Number(match[3]),
  };
}
