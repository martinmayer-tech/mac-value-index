import {z} from 'zod';

import {
  findDuplicates,
  httpsUrlSchema,
  isoDateSchema,
  nonEmptyStringSchema,
  positiveIntSchema,
  schemaVersionSchema,
  slugSchema,
} from './common.js';

/**
 * Geekbench Metal scores entered by hand from Geekbench's own GPU chart.
 * Geekbench does not allow automated collection, so a person copies each
 * figure. An entry with a null score has not been entered yet.
 */
export const metalScoreSchema = z
  .strictObject({
    chipId: slugSchema,
    /** What the chart calls the GPU, as read, for example "Apple M1 Max". */
    chartName: z.string().nullable(),
    metal: positiveIntSchema.nullable(),
    sourceUrl: httpsUrlSchema.nullable(),
    retrievedDate: isoDateSchema.nullable(),
    note: z.string().nullable(),
  })
  .refine(
    entry =>
      entry.metal === null ||
      (entry.sourceUrl !== null && entry.retrievedDate !== null),
    {message: 'an entered score needs a sourceUrl and a retrievedDate'},
  );
export type MetalScore = z.infer<typeof metalScoreSchema>;

export const metalScoresFileSchema = z
  .strictObject({
    schemaVersion: schemaVersionSchema,
    geekbenchVersion: nonEmptyStringSchema,
    /** The chart the scores are copied from. */
    chartUrl: httpsUrlSchema,
    instructions: nonEmptyStringSchema,
    scores: z.array(metalScoreSchema),
  })
  .superRefine((file, context) => {
    for (const id of findDuplicates(file.scores.map(score => score.chipId))) {
      context.addIssue({
        code: 'custom',
        path: ['scores'],
        message: `duplicate chip id "${id}"`,
      });
    }
  });
export type MetalScoresFile = z.infer<typeof metalScoresFileSchema>;
