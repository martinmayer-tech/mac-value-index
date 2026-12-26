import {z} from 'zod';

import {
  adapterKindSchema,
  collectedBySchema,
  conditionSchema,
  deviceClassSchema,
  findDuplicates,
  formFactorSchema,
  gbpSchema,
  httpsUrlSchema,
  isoDateSchema,
  nonEmptyStringSchema,
  nonNegativeIntSchema,
  positiveIntSchema,
  osSchema,
  schemaVersionSchema,
  slugSchema,
} from './common.js';

/** Stable hash of seller, model, chip variant, RAM, SSD and condition. */
export const listingIdSchema = z
  .string()
  .regex(/^[a-f0-9]{16}$/, 'must be a 16-character lowercase hex id');

export const listingSchema = z.strictObject({
  id: listingIdSchema,
  /** Product title exactly as the source states it. */
  title: nonEmptyStringSchema,
  /** Normalised model name, for example "MacBook Pro 14-inch". */
  model: nonEmptyStringSchema,
  year: z.int().min(2020).max(2100).nullable(),
  formFactor: formFactorSchema,
  /** Device kind, defaulting to mac for older listings (ADR-0002). */
  deviceClass: deviceClassSchema.default('mac'),
  /** Operating system, defaulting to macos for older listings (ADR-0002). */
  os: osSchema.default('macos'),
  /** Id of a chip variant in chips.json. Null for a PC (ADR-0013). */
  chipId: slugSchema.nullable(),
  /** Id of a CPU in pc-parts.json. Absent for a Mac (ADR-0013). */
  cpuId: slugSchema.optional(),
  /** Id of a GPU in pc-parts.json. Absent for a Mac (ADR-0013). */
  gpuId: slugSchema.optional(),
  ramGb: positiveIntSchema,
  ssdGb: positiveIntSchema,
  condition: conditionSchema,
  grade: z.string().nullable(),
  warrantyMonths: nonNegativeIntSchema.nullable(),
  /** Price in GBP including VAT. */
  priceGbp: gbpSchema,
  /** Apple's price for the same configuration when new, where known. */
  rrpGbp: gbpSchema.nullable(),
  seller: nonEmptyStringSchema,
  sourceUrl: httpsUrlSchema,
  retrievedDate: isoDateSchema,
  collectedBy: collectedBySchema,
  sku: z.string().nullable(),
  note: z.string().nullable(),
});
export type Listing = z.infer<typeof listingSchema>;

type Hardware = Pick<Listing, 'deviceClass' | 'chipId' | 'cpuId' | 'gpuId'>;

/**
 * The hardware rule (ADR-0013): a Mac names a chip and no parts, and any
 * other class names a CPU and a GPU and no chip. Returns one message per
 * break, or none.
 */
export function hardwareIssues(listing: Hardware): readonly string[] {
  const hasParts = listing.cpuId !== undefined || listing.gpuId !== undefined;
  if (listing.deviceClass === 'mac') {
    return [
      listing.chipId === null ? 'a mac listing needs a chipId' : null,
      hasParts ? 'a mac listing takes no cpuId or gpuId' : null,
    ].filter(issue => issue !== null);
  }
  return [
    listing.chipId === null
      ? null
      : `a ${listing.deviceClass} listing takes no chipId`,
    listing.cpuId === undefined
      ? `a ${listing.deviceClass} listing needs a cpuId`
      : null,
    listing.gpuId === undefined
      ? `a ${listing.deviceClass} listing needs a gpuId`
      : null,
  ].filter(issue => issue !== null);
}

/** Adds one issue per hardware rule break, at the listing's path. */
export function checkHardware(
  listings: readonly Hardware[],
  context: z.RefinementCtx,
): void {
  for (const [index, listing] of listings.entries()) {
    for (const message of hardwareIssues(listing)) {
      context.addIssue({code: 'custom', path: ['listings', index], message});
    }
  }
}

export const SOURCE_STATUSES = ['ok', 'failed', 'skipped'] as const;
export const sourceStatusValueSchema = z.enum(SOURCE_STATUSES);

export const sourceStatusSchema = z.strictObject({
  adapterId: slugSchema,
  name: nonEmptyStringSchema,
  kind: adapterKindSchema,
  condition: conditionSchema,
  url: httpsUrlSchema,
  status: sourceStatusValueSchema,
  listingCount: nonNegativeIntSchema,
  error: z.string().nullable(),
  retrievedDate: isoDateSchema,
});
export type SourceStatus = z.infer<typeof sourceStatusSchema>;

export const listingSnapshotSchema = z
  .strictObject({
    schemaVersion: schemaVersionSchema,
    snapshotDate: isoDateSchema,
    sourceStatus: z.array(sourceStatusSchema),
    listings: z.array(listingSchema),
  })
  .superRefine((snapshot, context) => {
    checkHardware(snapshot.listings, context);
    const ids = snapshot.listings.map(listing => listing.id);
    for (const id of findDuplicates(ids)) {
      context.addIssue({
        code: 'custom',
        path: ['listings'],
        message: `duplicate listing id "${id}"`,
      });
    }
    const adapterIds = snapshot.sourceStatus.map(status => status.adapterId);
    for (const id of findDuplicates(adapterIds)) {
      context.addIssue({
        code: 'custom',
        path: ['sourceStatus'],
        message: `duplicate adapter id "${id}"`,
      });
    }
  });
export type ListingSnapshot = z.infer<typeof listingSnapshotSchema>;
